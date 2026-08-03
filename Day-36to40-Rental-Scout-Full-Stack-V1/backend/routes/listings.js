const express = require("express");
const pool = require("../db");
const fallbackListings = require("../data/fallbackListings");

const router = express.Router();

// GET all listings
router.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM listings ORDER BY id");

    res.json(result.rows);
  } catch (error) {
    console.error(error);

    res.json(fallbackListings);
  }
});

// GET listing by id
router.get("/:id", async (req, res) => {
  try {
    const listingId = Number(req.params.id);

    if (!Number.isInteger(listingId) || listingId <= 0) {
      return res.status(400).json({
        error: "Listing id must be a positive number",
      });
    }

    const result = await pool.query("SELECT * FROM listings WHERE id = $1", [
      listingId,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Listing not found",
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);

    const fallbackListing = fallbackListings.find(
      (listing) => listing.id === Number(req.params.id),
    );

    if (!fallbackListing) {
      return res.status(404).json({
        error: "Listing not found",
      });
    }

    res.json(fallbackListing);
  }
});

module.exports = router;
