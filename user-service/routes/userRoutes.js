const express = require("express");

const {
    getMe,
    getUserById
} = require("../controllers/userController");

const authenticateToken = require("../middleware/authMiddleware");

const authorizeAdmin = require("../middleware/adminMiddleware");

const router = express.Router();

// Current logged-in user
router.get("/me", authenticateToken, getMe);

// Admin-only user details
router.get("/:id", authenticateToken, authorizeAdmin, getUserById);

module.exports = router;