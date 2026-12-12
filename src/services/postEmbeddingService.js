
const postRepository = require("../repositories/postRepository");
const embeddingRepository = require("../repositories/embeddingRepository");
const aiUsageRepository = require("../repositories/aiUsageRepository");
const { generateEmbedding } = require("./embeddingService");
const { calculateEstimatedCostUsd } = require("./aiCostService");

async function generatePostEmbedding(postId) {
    const post = await postRepository.findPostById(postId);

    if (!post) {
        throw new Error("Post not found");
    }

    // 1. Generate embedding
        const embeddingResult = await generateEmbedding(post.content);

        const embeddingCost = calculateEstimatedCostUsd({
        provider: embeddingResult.provider,
        model: embeddingResult.model,
        inputTokens: embeddingResult.inputTokens,
        outputTokens: embeddingResult.outputTokens
    });

    // 2. Log embedding usage
    try {
                    await aiUsageRepository.logUsage({
            provider: embeddingResult.provider,
            model: embeddingResult.model,
            operation: "post_embedding",
            inputTokens: embeddingResult.inputTokens,
            outputTokens: embeddingResult.outputTokens,
            estimatedCostUsd: embeddingCost
        });
    } catch (error) {
        console.error("Failed to save post embedding usage:", error.message);
    }

    // 3. Save actual vector
    const savedEmbedding = await embeddingRepository.savePostEmbedding(
        postId,
        embeddingResult.embedding,
        embeddingResult.model
    );

    return savedEmbedding;
}

module.exports = {
    generatePostEmbedding
};
