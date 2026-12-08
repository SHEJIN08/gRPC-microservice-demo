require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");

const startGrpcServer = require("./grpc/userGrpc");

const app = express();

// CORS CONFIGURATION
app.use(cors({
    origin: process.env.CLIENT_URL || "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// GLOBAL MIDDLEWARE
app.use(express.json());

// ROUTES
app.use("/auth", authRoutes);
app.use("/users", userRoutes);

// START SERVER
const startServer = async () => {
    try {
        await connectDB();

        app.listen(process.env.PORT || 5001, () => {
            console.log(
                `User HTTP server running on port ${process.env.PORT || 5001}`
            );
        });

        startGrpcServer();

    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

startServer();