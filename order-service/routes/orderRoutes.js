const express = require("express");

const authenticateToken = require("../middleware/authMiddleware");

const {
    createOrder,
    getOrders,
    getOrderById,
    updateOrder
} = require("../controllers/orderController");

const router = express.Router();

// Every order endpoint requires authentication
router.use(authenticateToken);

router.post("/", createOrder);

// Get user's orders or all orders for verified admin
router.get("/", getOrders);

// Update order status 
router.patch("/:id/status", updateOrder);

// Get individual order
router.get("/:id", getOrderById);

module.exports = router;