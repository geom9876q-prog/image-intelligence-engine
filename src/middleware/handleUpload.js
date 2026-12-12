
const multer = require("multer");

function handleUpload(error, req, res, next) {
    if (error instanceof multer.MulterError) {
        if (error.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({
                success: false,
                message: "Image size cannot exceed 5 MB"
            });
        }

        return res.status(400).json({
            success: false,
            message: "Image upload failed",
            error: error.message
        });
    }

    if (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    next();
}

module.exports = handleUpload;

