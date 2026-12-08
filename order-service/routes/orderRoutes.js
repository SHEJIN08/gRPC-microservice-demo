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

router.get("/", getOrders);

router.get("/:id", getOrderById);

router.patch("/:id", updateOrder);

module.exports = router;