const aiPricing = require("../config/aiPricing");

function calculateEstimatedCostUsd({
    provider,
    model,
    inputTokens,
    outputTokens
}) {
    // Missing usage means cost cannot be calculated.
    if (inputTokens == null || outputTokens == null) {
        return null;
    }

    // Reject invalid token counts.
    if (
        !Number.isFinite(inputTokens) ||
        !Number.isFinite(outputTokens) ||
        inputTokens < 0 ||
        outputTokens < 0
    ) {
        throw new Error("Invalid token usage values");
    }

    const modelPricing = aiPricing[provider]?.[model];

    // Never assume an unknown model is free.
    if (!modelPricing) {
        console.warn(`Pricing not configured for ${provider}/${model}`);
        return null;
    }

    const inputCost =
        (inputTokens / 1_000_000) *
        modelPricing.inputPricePerMillion;

    const outputCost =
        (outputTokens / 1_000_000) *
        modelPricing.outputPricePerMillion;

    return Number((inputCost + outputCost).toFixed(8));
}

module.exports = {
    calculateEstimatedCostUsd
};
