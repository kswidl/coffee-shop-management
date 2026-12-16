const express = require("express");

const {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrderStatus
} = require("../controllers/orderController");

const router = express.Router();

router.get("/", getAllOrders);
router.get("/:id", getOrderById);
router.post("/", createOrder);
router.patch("/:id/status", updateOrderStatus);

module.exports = router;