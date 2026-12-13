
require("dotenv").config();

const bcrypt = require("bcrypt");
const pool = require("../src/config/db");

async function seedAdmin() {
    try {
        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;

        if (!email || !password) {
            throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required");
        }

        const existingAdmin = await pool.query(
            "SELECT id FROM users WHERE email = $1",
            [email]
        );

        if (existingAdmin.rows.length > 0) {
            console.log("Admin account already exists.");
            return;
        }

        const passwordHash = await bcrypt.hash(password, 12);

        await pool.query(
            `INSERT INTO users (email, password_hash, role)
             VALUES ($1, $2, 'admin')`,
            [email, passwordHash]
        );

        console.log("Admin account created successfully.");

    } catch (error) {
        console.error("Admin seeding failed:", error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

seedAdmin();
