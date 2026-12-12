const imageRepository = require("../repositories/imageRepository");
const embeddingRepository = require("../repositories/embeddingRepository");
const { generateEmbedding } = require("./embeddingService");
const { calculateEstimatedCostUsd } = require("./aiCostService");

async function generateImageEmbedding(imageId) {
    // 1. Fetch image details
    const image = await imageRepository.findImageById(imageId);

    if (!image) {
        throw new Error("Image not found");
    }

    if (!image.caption) {
        throw new Error("Image caption is missing");
    }

    // 2. Generate embedding from the caption
    const embedding = await generateEmbedding(image.caption);

    // 3. Save embedding in PostgreSQL
    const savedEmbedding = await embeddingRepository.saveImageEmbedding(
        imageId,
        embedding,
        "gemini-embedding-001"
    );

    return savedEmbedding;
}

module.exports = {
    generateImageEmbedding
};