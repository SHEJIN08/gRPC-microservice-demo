const jwt = require("jsonwebtoken");

const authenticateToken = (req, res, next) => {

    // Public endpoints
    const publicRoutes = [
        "/api/auth/login",
        "/api/auth/register"
    ];

    if (
        req.method === "POST" &&
        publicRoutes.includes(req.path)
    ) {
        return next();
    }

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Access token required"
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};

module.exports = authenticateToken;