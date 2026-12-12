const express = require("express");
const pool = require("./config/db.js");
const errorMiddleware = require("./middleware/errorMiddleware");
const imageRoutes = require("./routes/imageRoutes");
const postRoutes = require("./routes/postRoutes");
const boss = require("./config/jobQueue");
const registerImageWorker = require("./workers/imageWorker.js");


const app = express();

const PORT = 3000;

// Middleware to read JSON request bodies
app.use(express.json());

app.use("/api/images", imageRoutes);
app.use("/api/posts", postRoutes);

// Health check endpoint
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

// Start the server
async function startServer() {
    try {
        await boss.start();

        await registerImageWorker();

        console.log("Background job queue started");

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
}

app.use(errorMiddleware);

startServer();