const { Pool } = require("pg");
const path = require("path");

require("dotenv").config({
  path: path.join(__dirname, ".env"),
});

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

const images = [
  "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80",
];

async function updateImages() {
  const result = await pool.query("SELECT id FROM listings ORDER BY id");

  for (let i = 0; i < result.rows.length; i++) {
    await pool.query("UPDATE listings SET image_url = $1 WHERE id = $2", [
      images[i % images.length],
      result.rows[i].id,
    ]);
  }

  console.log(`Updated ${result.rows.length} listing images`);
  await pool.end();
}

updateImages().catch(async (error) => {
  console.error(error);
  await pool.end();
  process.exit(1);
});
