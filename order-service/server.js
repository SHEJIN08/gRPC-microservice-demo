require("dotenv").config();

const express = require("express");
const cors = require("cors");

const prisma = require("./config/prisma");

const orderRoutes = require("./routes/orderRoutes");

const app = express();

app.use(cors({
    origin: process.env.CLIENT_URL || "*",
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

// Routes
app.use("/orders", orderRoutes);

const PORT = process.env.PORT || 5002;

async function startServer() {
    try {
        await prisma.$connect();

        console.log("PostgreSQL connected successfully");

        app.listen(PORT, () => {
            console.log(`Order Service running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
}

startServer();