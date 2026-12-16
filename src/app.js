const express = require("express");
const cors = require("cors");

const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Coffee Shop Management API",
    status: "running"
  });
});

app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    database: "PostgreSQL"
  });
});

app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);

module.exports = app;