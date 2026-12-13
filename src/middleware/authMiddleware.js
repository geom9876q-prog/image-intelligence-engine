
const jwt = require("jsonwebtoken");
const AppError = require("../utils/AppError");

function authenticateAdmin(req, res, next) {
    const authHeader = req.headers.authorization;

    // Check whether token exists
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return next(
            new AppError("Please login to access this resource", 401)
        );
    }

    const token = authHeader.split(" ")[1];

    try {
        // Verify JWT
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Check admin role
        if (decoded.role !== "admin") {
            return next(
                new AppError("Access denied. Admin privileges required.", 403)
            );
        }

        // Attach authenticated user to request
        req.user = decoded;

        next();

    } catch (error) {
        return next(
            new AppError("Invalid or expired token. Please login again.", 401)
        );
    }
}

module.exports = authenticateAdmin;
