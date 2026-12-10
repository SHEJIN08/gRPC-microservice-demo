require("dotenv").config();

const express = require("express");
const morgan = require("morgan");
const cors = require("cors");

const authenticateToken = require("./middleware/authMiddleware");
const limiter = require("./middleware/rateLimiter");

const {
    userServiceProxy,
    authServiceProxy,
    orderServiceProxy
} = require("./config/proxy");

const app = express();

// CORS CONFIGURATION
app.use(cors({
    origin: [
        "http://localhost:3005"
    ],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// REQUEST LOGGING
app.use(morgan(":method :url :status :response-time ms"));

// RATE LIMITING
app.use(limiter);

// JWT AUTHENTICATION
app.use(authenticateToken);

// AUTH ROUTES
app.use("/api/auth", authServiceProxy);

// USER ROUTES
app.use("/api/users", userServiceProxy);

// ORDER ROUTES
app.use("/api/orders", orderServiceProxy);

// START SERVER
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`API Gateway running on port ${PORT}`);
});