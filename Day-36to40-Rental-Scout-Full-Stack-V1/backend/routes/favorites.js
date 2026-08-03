const express = require("express");
const requireCurrentUser = require("../middleware/auth");
const pool = require("../db");

const router = express.Router();

router.get("/", requireCurrentUser, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT listings.*
       FROM favorites
       JOIN listings ON listings.id = favorites.listing_id
       WHERE favorites.user_id = $1
       ORDER BY favorites.created_at DESC`,
      [req.user.id],
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to fetch favorites",
    });
  }
});

router.post("/", requireCurrentUser, async (req, res) => {
  const listingId = Number(req.body.listingId);

  try {
    if (!Number.isInteger(listingId) || listingId <= 0) {
      return res.status(400).json({
        error: "Listing id must be a positive number",
      });
    }

    const result = await pool.query(
      `INSERT INTO favorites (user_id, listing_id)
       VALUES ($1, $2)
       ON CONFLICT (user_id, listing_id) DO NOTHING
       RETURNING id, user_id, listing_id, created_at`,
      [req.user.id, listingId],
    );

    if (result.rows.length === 0) {
      return res.status(200).json({
        message: "Listing already saved",
      });
    }

    res.status(201).json({
      message: "Listing saved",
      favorite: result.rows[0],
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to save favorite",
    });
  }
});

router.delete("/:listingId", requireCurrentUser, async (req, res) => {
  const listingId = Number(req.params.listingId);

  if (!Number.isInteger(listingId) || listingId <= 0) {
    return res.status(400).json({
      error: "Listing id must be a positive number",
    });
  }
  try {
    const result = await pool.query(
      `DELETE FROM favorites
       WHERE user_id = $1 AND listing_id = $2
       RETURNING id`,
      [req.user.id, listingId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Favorite not found",
      });
    }

    res.json({
      message: "Favorite removed",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to remove favorite",
    });
  }
});

module.exports = router;
