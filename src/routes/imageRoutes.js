
const express = require("express");
const imageController = require("../controllers/imageController");
const upload = require("../middleware/uploadMiddleware");
const handleUpload = require("../middleware/handleUpload");
const authenticateAdmin = require("../middleware/authMiddleware");

const router = express.Router();

// Public: View image metadata
router.get("/:id", imageController.getImage);

// Public: View/download actual image
router.get("/:id/file", imageController.serveImage);

// Admin only: Generate image embedding
router.post(
    "/:id/embedding",
    authenticateAdmin,
    imageController.generateEmbedding
);

// Admin only: Upload image
router.post(
    "/upload",
    authenticateAdmin,
    (req, res, next) => {
        upload.single("image")(req, res, (error) => {
            if (error) return handleUpload(error, req, res, next);
            next();
        });
    },
    imageController.uploadImage
);

// Admin only: Process image
router.post("/:id/process", authenticateAdmin, imageController.processImage);

router.get("/", authenticateAdmin, imageController.getAllImages);
router.delete("/:id", authenticateAdmin, imageController.deleteImage);

module.exports = router;
