const express = require("express");
const pool = require("../db");
const requireCurrentUser = require("../middleware/auth");

const router = express.Router();

// GET all requests for the logged-in user
router.get("/", requireCurrentUser, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT requests.*, listings.title, listings.location
        FROM requests
        JOIN listings
        ON listings.id = requests.listing_id
        WHERE requests.user_id = $1
        ORDER BY requests.created_at DESC`,
      [req.user.id],
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to fetch requests",
    });
  }
});

// Create a new rental request
router.post("/", requireCurrentUser, async (req, res) => {
  const listingId = Number(req.body.listing_id);
  const message = req.body.message;
  try {
    if (!Number.isInteger(listingId) || listingId <= 0) {
      return res
        .status(400)
        .json({ error: "Listing id must be a positive number" });
    }

    if (!message || message.trim() === "") {
      return res.status(400).json({ error: "Message is required" });
    }

    const result = await pool.query(
      `INSERT INTO requests (user_id, listing_id, message)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [req.user.id, listingId, message],
    );

    res.status(201).json({
      message: "Request submitted successfully",
      request: result.rows[0],
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to submit request",
    });
  }
});

module.exports = router;
