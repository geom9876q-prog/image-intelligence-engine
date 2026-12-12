const express = require("express");
const imageController = require("../controllers/imageController");
const upload = require("../middleware/uploadMiddleware");
const handleUpload = require("../middleware/handleUpload");

const router = express.Router();

// Create image record
//router.post("/", imageController.createImage); upload image took the job

// Get image by ID
router.get("/:id", imageController.getImage);

router.post("/:id/embedding", imageController.generateEmbedding);
router.post("/upload",
    (req, res, next) => {
        upload.single("image")(req, res, (error) => {
            if (error) return handleUpload(error, req, res, next);
            next();
        });
    },
    imageController.uploadImage
);
router.post("/:id/process", imageController.processImage);

module.exports = router;
