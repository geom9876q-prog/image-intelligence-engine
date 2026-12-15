require("dotenv").config();

const express = require("express");
const pool = require("./config/db.js");
const errorMiddleware = require("./middleware/errorMiddleware");
const imageRoutes = require("./routes/imageRoutes");
const postRoutes = require("./routes/postRoutes");
const boss = require("./config/jobQueue");
const registerImageWorker = require("./workers/imageWorker.js");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");

const app = express();

const PORT = Number(process.env.PORT) || 3000;

const allowedOrigins = (
    process.env.CLIENT_URL || "http://localhost:5173"
).split(",").map(origin => origin.trim());

app.use(cors({
    origin: allowedOrigins
}));

app.use(express.json());

app.use("/api/images", imageRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/auth", authRoutes);

app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Image Matching Engine API is running"
    });
});

app.get("/health/db", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.status(200).json({
            success: true,
            message: "Database connected successfully",
            time: result.rows[0].now
        });
    } catch (error) {
        console.error("Database connection failed:", error.message);

        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

app.use(errorMiddleware);

async function startServer() {
    try {
        await boss.start();
        await registerImageWorker();

        console.log("Background job queue started");

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
}

startServer();
