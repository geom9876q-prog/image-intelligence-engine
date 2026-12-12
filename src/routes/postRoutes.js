const express = require("express");
const postController = require("../controllers/postController");
const validateRequest = require("../middleware/validateRequest");
const createPostSchema = require("../validators/createPostSchema");

const router = express.Router();

router.post( "/",validateRequest(createPostSchema),  postController.createPost);
router.get("/:id", postController.getPost);
router.post("/:id/embedding", postController.generateEmbedding);
router.post("/:id/match-images", postController.findMatchingImages);

module.exports = router;
