
const imageRepository = require("../repositories/imageRepository");
const embeddingRepository = require("../repositories/embeddingRepository");
const aiUsageRepository = require("../repositories/aiUsageRepository");
const AppError = require("../utils/AppError");
const { calculateEstimatedCostUsd } = require("./aiCostService");

const { analyzeImage } = require("./visionService");
const { generateEmbedding } = require("./embeddingService");

async function processImage(imageId) {
    const image = await imageRepository.findImageById(imageId);

    if (!image) {
        throw new AppError("Image not found", 404);
    }

    try {
        // 1. Mark processing as started
        await imageRepository.updateImageStatus(imageId, "processing");

        // 2. Analyze image
        const aiResponse = await analyzeImage(image.file_path);

        // 3. Extract validated metadata
        const metadata = aiResponse.metadata;

                const analysisCost = calculateEstimatedCostUsd({
            provider: aiResponse.provider,
            model: aiResponse.model,
            inputTokens: aiResponse.inputTokens,
            outputTokens: aiResponse.outputTokens
        });

        // 4. Save AI usage
        try {
                        await aiUsageRepository.logUsage({
                provider: aiResponse.provider,
                model: aiResponse.model,
                operation: "image_analysis",
                inputTokens: aiResponse.inputTokens,
                outputTokens: aiResponse.outputTokens,
                estimatedCostUsd: analysisCost
            });
        } catch (error) {
            console.error("Failed to save AI usage:", error.message);
        }

        // 5. Save image metadata
        await imageRepository.updateImageMetadata(imageId, metadata);

        
        // 6. Generate embedding from caption
        const embeddingResult = await generateEmbedding(metadata.caption);

                const embeddingCost = calculateEstimatedCostUsd({
            provider: embeddingResult.provider,
            model: embeddingResult.model,
            inputTokens: embeddingResult.inputTokens,
            outputTokens: embeddingResult.outputTokens
        });

        // 7. Log embedding usage
        try {
                        await aiUsageRepository.logUsage({
                provider: embeddingResult.provider,
                model: embeddingResult.model,
                operation: "image_embedding",
                inputTokens: embeddingResult.inputTokens,
                outputTokens: embeddingResult.outputTokens,
                estimatedCostUsd: embeddingCost
            });
        } catch (error) {
            console.error("Failed to save image embedding usage:", error.message);
        }

        // 8. Save actual embedding vector
        const savedEmbedding = await embeddingRepository.saveImageEmbedding(
            imageId,
            embeddingResult.embedding,
            embeddingResult.model
        );

        // 9. Mark processing as completed
        await imageRepository.updateImageStatus(imageId, "completed");

        return {
            imageId,
            metadata,
            embeddingId: savedEmbedding.id
        };

    } catch (error) {
        throw error;
    }
}

module.exports = { processImage };
