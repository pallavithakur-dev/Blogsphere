const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Protect Routes
const protect = async (req, res, next) => {
    try {
        let token;

        // Check Authorization Header
        if (
            req.headers.authorization &&
            req.headers.authorization.startsWith("Bearer ")
        ) {
            token = req.headers.authorization.split(" ")[1];
        }

        // Check Token
        if (!token) {
            const error = new Error("Not authorized, no token provided");
            error.statusCode = 401;
            throw error;
        }

        // Verify JWT Token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Find User
        const user = await User.findById(decoded.id).select("-password");

        if (!user) {
            const error = new Error("User not found");
            error.statusCode = 401;
            throw error;
        }

        // Check Account Status
        if (!user.isActive) {
            const error = new Error("Your account is inactive");
            error.statusCode = 403;
            throw error;
        }

        // Attach User
        req.user = user;

        next();

    } catch (error) {

        // Handle JWT Errors
        if (
            error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError"
        ) {
            error.statusCode = 401;
            error.message = "Not authorized, invalid or expired token";
        }

        next(error);
    }
};

module.exports = { protect };
