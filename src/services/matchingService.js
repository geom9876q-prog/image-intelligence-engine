const embeddingRepository = require("../repositories/embeddingRepository");
const suggestionRepository = require("../repositories/suggestionRepository");
const postRepository = require("../repositories/postRepository");
const mismatchGuardService = require("../services/mismatchGuardService");

async function findMatchingImages(postId, limit = 5) {

    // 1. Fetch the blog post
    const post = await postRepository.findPostById(postId);

    if (!post) {
        throw new Error("Post not found");
    }

    // 2. Retrieve semantically similar images
    const matches = await embeddingRepository.findSimilarImagesForPost(
        postId,
        limit
    );

    // 3. Evaluate each image using the mismatch guard
    const suggestions = [];

    for (let i = 0; i < matches.length; i++) {
        const match = matches[i];

        const guardResult = mismatchGuardService.evaluateMatch(
            post,
            match
        );

        // 4. Save the decision and explanation
        const suggestion = await suggestionRepository.createSuggestion(
            postId,
            match.image_id,
            match.similarity_score,
            guardResult.guardStatus,
            guardResult.reason,
            i + 1
        );

        suggestions.push(suggestion);
    }

    // 5. Return accepted and rejected candidates
    const acceptedSuggestions = suggestions.filter(
        suggestion => suggestion.guard_status === "accepted"
    );

    return {
        hasConfidentMatch: acceptedSuggestions.length > 0,
        message: acceptedSuggestions.length > 0
            ? "Confident image matches found."
            : "No confident match found.",
        suggestions
    };
}

module.exports = {
    findMatchingImages
};
