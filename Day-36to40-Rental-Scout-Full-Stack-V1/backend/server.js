const express = require("express");
const cors = require("cors");

const healthRoutes = require("./routes/health");
const listingRoutes = require("./routes/listings");
const authRoutes = require("./routes/auth");
const favoriteRoutes = require("./routes/favorites");
const requestRoutes = require("./routes/requests");
const adminRoutes = require("./routes/admin");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", healthRoutes);
app.use("/api/listings", listingRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/admin", adminRoutes);

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
