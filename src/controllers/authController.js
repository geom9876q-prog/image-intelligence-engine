
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const pool = require("../config/db");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");

exports.login = catchAsync(async (req, res, next) => {
    const { email, password } = req.body;

    // 1. Validate input
    if (!email || !password) {
        return next(
            new AppError("Email and password are required", 400)
        );
    }

    // 2. Find admin in database
    const result = await pool.query(
        `SELECT id, email, password_hash, role
         FROM users
         WHERE email = $1`,
        [email.trim().toLowerCase()]
    );

    const admin = result.rows[0];

    // 3. Verify credentials
    if (!admin || !(await bcrypt.compare(password, admin.password_hash))) {
        return next(
            new AppError("Invalid email or password", 401)
        );
    }

    // 4. Generate JWT
    const token = jwt.sign(
        {
            id: admin.id,
            role: admin.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1d"
        }
    );

    // 5. Send response
    res.status(200).json({
        success: true,
        message: "Login successful",
        data: {
            user: {
                id: admin.id,
                email: admin.email,
                role: admin.role
            },
            token
        }
    });
});
