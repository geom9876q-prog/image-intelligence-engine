
require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const MODEL = "gemini-embedding-001";


async function generateEmbedding(text) {
    const response = await ai.models.embedContent({
        model: MODEL,
        contents: text,
        config: {
            outputDimensionality: 3072
        }
    });

    console.log("Embedding response:", response);

    const embedding = response.embeddings[0];

    const inputTokens =
        response.usageMetadata?.promptTokenCount ??
        embedding.statistics?.tokenCount ??
        null;

    return {
        embedding: embedding.values,
        provider: "gemini",
        model: MODEL,
        inputTokens,
        outputTokens: 0
    };
}

module.exports = {
    generateEmbedding
};
