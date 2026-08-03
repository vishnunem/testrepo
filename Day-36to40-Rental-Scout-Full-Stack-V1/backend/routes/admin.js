const express = require("express");
const pool = require("../db");
const requireCurrentUser = require("../middleware/auth");

const router = express.Router();

function requireAdmin(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      error: "Admin access required",
    });
  }

  next();
}

router.use(requireCurrentUser);
router.use(requireAdmin);

router.post("/listings", async (req, res) => {
  const {
    title,
    location,
    price,
    bedrooms,
    bathrooms,
    description,
    image_url,
  } = req.body;

  try {
    if (
      !title ||
      !location ||
      !price ||
      bedrooms === undefined ||
      bathrooms === undefined ||
      !description ||
      !image_url
    ) {
      return res.status(400).json({
        error: "All listing fields are required",
      });
    }
    const priceNumber = Number(price);
    const bedroomsNumber = Number(bedrooms);
    const bathroomsNumber = Number(bathrooms);

    if (!Number.isFinite(priceNumber) || priceNumber <= 0) {
      return res.status(400).json({
        error: "Price must be greater than 0",
      });
    }

    if (
      !Number.isFinite(bedroomsNumber) ||
      !Number.isFinite(bathroomsNumber) ||
      bedroomsNumber < 0 ||
      bathroomsNumber < 0
    ) {
      return res.status(400).json({
        error: "Bedrooms and bathrooms cannot be negative",
      });
    }
    const result = await pool.query(
      `INSERT INTO listings
        (title, location, price, bedrooms, bathrooms, description, image_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [title, location, price, bedrooms, bathrooms, description, image_url],
    );

    res.status(201).json({
      message: "Listing added successfully",
      listing: result.rows[0],
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to add listing",
    });
  }
});

router.put("/listings/:id", async (req, res) => {
  const {
    title,
    location,
    price,
    bedrooms,
    bathrooms,
    description,
    image_url,
    is_available,
  } = req.body;

  if (
    price !== undefined &&
    (!Number.isFinite(Number(price)) || Number(price) <= 0)
  ) {
    return res.status(400).json({
      error: "Price must be greater than 0",
    });
  }

  if (
    bedrooms !== undefined &&
    (!Number.isFinite(Number(bedrooms)) || Number(bedrooms) < 0)
  ) {
    return res.status(400).json({
      error: "Bedrooms cannot be negative",
    });
  }

  if (
    bathrooms !== undefined &&
    (!Number.isFinite(Number(bathrooms)) || Number(bathrooms) < 0)
  ) {
    return res.status(400).json({
      error: "Bathrooms cannot be negative",
    });
  }
  try {
    const result = await pool.query(
      `UPDATE listings
       SET
        title = COALESCE($1, title),
        location = COALESCE($2, location),
        price = COALESCE($3, price),
        bedrooms = COALESCE($4, bedrooms),
        bathrooms = COALESCE($5, bathrooms),
        description = COALESCE($6, description),
        image_url = COALESCE($7, image_url),
        is_available = COALESCE($8, is_available)
       WHERE id = $9
       RETURNING *`,
      [
        title,
        location,
        price,
        bedrooms,
        bathrooms,
        description,
        image_url,
        is_available,
        req.params.id,
      ],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Listing not found",
      });
    }

    res.json({
      message: "Listing updated successfully",
      listing: result.rows[0],
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to update listing",
    });
  }
});

router.delete("/listings/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "DELETE FROM listings WHERE id = $1 RETURNING id",
      [req.params.id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Listing not found",
      });
    }

    res.json({
      message: "Listing deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to delete listing",
    });
  }
});

router.get("/requests", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        requests.id,
        requests.message,
        requests.status,
        requests.created_at,
        users.name AS user_name,
        users.email AS user_email,
        listings.title AS listing_title
       FROM requests
       JOIN users ON users.id = requests.user_id
       JOIN listings ON listings.id = requests.listing_id
       ORDER BY requests.created_at DESC`,
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to fetch rental requests",
    });
  }
});

module.exports = router;
