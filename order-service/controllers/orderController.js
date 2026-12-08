const prisma = require("../config/prisma");

const grpc = require("@grpc/grpc-js");

const {
    getUser,
    getCurrentUser
} = require("../grpc/userClient");

const validStatuses = [
    "pending",
    "processing",
    "shipped",
    "delivered"
];

// CREATE ORDER
const createOrder = async (req, res) => {
    try {
        const { item, quantity, price } = req.body;

        // Validate request
        if (
            !item ||
            !Number.isInteger(quantity) ||
            quantity <= 0 ||
            typeof price !== "number" ||
            !Number.isFinite(price) ||
            price <= 0
        ) {
            return res.status(400).json({
                message: "Valid item, quantity and price are required"
            });
        }

        // Get userId from verified JWT
        const userId = req.user.userId;

        // Verify user through gRPC
        const user = await getUser(userId);

        // Save order in PostgreSQL
        const order = await prisma.order.create({
            data: {
                userId,
                item,
                quantity,
                price
            }
        });

        res.status(201).json({
            message: "Order created successfully",
            user,
            order
        });

    } catch (error) {
        console.error(error);

        if (error.code === grpc.status.NOT_FOUND) {
            return res.status(404).json({
                message: "User does not exist"
            });
        }

        if (error.code !== undefined) {
            return res.status(503).json({
                message: "Unable to communicate with User Service"
            });
        }

        res.status(500).json({
            message: "Unable to create order"
        });
    }
};

// GET ALL ORDERS OF AUTHENTICATED USER
const getOrders = async (req, res) => {
    try {
        const orders = await prisma.order.findMany({
            where: {
                userId: req.user.userId
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        res.json(orders);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Unable to fetch orders"
        });
    }
};

// GET ORDER BY ID
const getOrderById = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid order ID"
            });
        }

        const order = await prisma.order.findUnique({
            where: { id }
        });

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        // Check ownership
        if (order.userId !== req.user.userId) {
            return res.status(403).json({
                message: "You cannot access this order"
            });
        }

        res.json(order);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Unable to fetch order"
        });
    }
};

// UPDATE ORDER STATUS
const updateOrder = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { status } = req.body;

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid order ID"
            });
        }

        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid order status"
            });
        }

        const order = await prisma.order.findUnique({
            where: { id }
        });

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        const isOwner = order.userId === req.user.userId;
        const isAdmin = req.user.role === "admin";

        // Normal user can update only their own order
        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                message: "You cannot update this order"
            });
        }

        // Admin must be verified through User Service
        if (isAdmin) {
            const currentUser = await getCurrentUser(
                req.user.userId
            );

            if (currentUser.role !== "admin") {
                return res.status(403).json({
                    message: "Admin privileges could not be verified"
                });
            }
        }

        const updatedOrder = await prisma.order.update({
            where: { id },
            data: { status }
        });

        res.json({
            message: "Order updated successfully",
            order: updatedOrder
        });

    } catch (error) {
        console.error(error);

        if (error.code === grpc.status.NOT_FOUND) {
            return res.status(403).json({
                message: "User could not be verified"
            });
        }

        if (error.code !== undefined) {
            return res.status(503).json({
                message: "Unable to verify user through User Service"
            });
        }

        res.status(500).json({
            message: "Unable to update order"
        });
    }
};

module.exports = {
    createOrder,
    getOrders,
    getOrderById,
    updateOrder
};