
const { generateText } = require("./ai/providerService");
const postMetadataSchema = require("../validators/postMetadataSchema");
const aiUsageRepository = require("../repositories/aiUsageRepository");
const { calculateEstimatedCostUsd } = require("./aiCostService");

async function understandPost(title, content) {
    const prompt = `
        Analyze this blog post and extract its main subject.

        Title: ${title}

        Content: ${content}

        Return JSON with:
        main_subject: main_subject: the specific primary subject of the article.
            Prefer the actual animal, person, object, or concept.
            Avoid describing the subject using a long sentence about its
            threats, benefits, or activities.
        category: broad category such as wildlife, technology,
                  travel, business, sports, health or news
        topics: array of important topics
        entities: array of important named entities and subjects

        Rules:
        - Focus on the main topic, not every word mentioned.
        - Distinguish the main subject from secondary mentions.
        - Do not invent entities.
        - Use concise, meaningful terms.
        - Return only valid JSON.
    `;

     const aiResponse = await generateText(prompt);

        const estimatedCostUsd = calculateEstimatedCostUsd({
        provider: aiResponse.provider,
        model: aiResponse.model,
        inputTokens: aiResponse.inputTokens,
        outputTokens: aiResponse.outputTokens
    });

    const responseText = aiResponse.text;

// Save AI token usage
        try {
            await aiUsageRepository.logUsage({
                provider: aiResponse.provider,
                model: aiResponse.model,
                operation: "post_understanding",
                inputTokens: aiResponse.inputTokens,
                outputTokens: aiResponse.outputTokens,
                estimatedCostUsd
            });
        } catch (error) {
            console.error("Failed to save AI usage:", error.message);
        }

    let metadata;

    try {
        metadata = JSON.parse(responseText);
    } catch {
        throw new Error("AI returned invalid JSON for post metadata");
    }

        const validationResult = postMetadataSchema.safeParse(metadata);

        if (!validationResult.success) {
            throw new Error("AI returned invalid post metadata");
        }

        return validationResult.data;

}

module.exports = {
    understandPost
};
