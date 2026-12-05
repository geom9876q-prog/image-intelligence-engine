
const express = require("express");

const app = express();

const PORT = 3000;

// Middleware to read JSON request bodies
app.use(express.json());

// Health check endpoint
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Image Matching Engine API is running"
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
