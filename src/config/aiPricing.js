
const aiPricing = {
    gemini: {
        "gemini-3.1-flash-lite": {
            inputPricePerMillion: 0.25,
            outputPricePerMillion: 1.50
        }
    },

    groq: {
        "qwen/qwen3.8-27b": {
            inputPricePerMillion: 0.80,
            outputPricePerMillion: 4.00
        }
    }
};

module.exports = aiPricing;
