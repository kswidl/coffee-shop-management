const express = require("express");
const cors = require("cors");

const productRoutes = require("./routes/productRoutes");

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

module.exports = app;