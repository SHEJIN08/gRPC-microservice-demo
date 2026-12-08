const { createProxyMiddleware } = require("http-proxy-middleware");

const userServiceProxy = createProxyMiddleware({
    target: process.env.USER_SERVICE_URL,

    changeOrigin: true,

    pathRewrite: (path) => `/users${path}`,

    on: {
        error: (error, req, res) => {
            console.error("User Service Proxy Error:", error.message);

            if (!res.headersSent) {
                res.status(502).json({
                    message: "User Service unavailable"
                });
            }
        }
    }
});

const authServiceProxy = createProxyMiddleware({
    target: process.env.USER_SERVICE_URL,

    changeOrigin: true,

    pathRewrite: (path) => `/auth${path}`,

    on: {
        error: (error, req, res) => {
            console.error("Auth Service Proxy Error:", error.message);

            if (!res.headersSent) {
                res.status(502).json({
                    message: "User Service unavailable"
                });
            }
        }
    }
});

const orderServiceProxy = createProxyMiddleware({
    target: process.env.ORDER_SERVICE_URL,

    changeOrigin: true,

    pathRewrite: (path) => `/orders${path === "/" ? "" : path}`,

    on: {
        error: (error, req, res) => {
            console.error("Order Service Proxy Error:", error.message);

            if (!res.headersSent) {
                res.status(502).json({
                    message: "Order Service unavailable"
                });
            }
        }
    }
});

module.exports = {
    userServiceProxy,
    authServiceProxy,
    orderServiceProxy
};