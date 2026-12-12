
require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");
const Groq = require("groq-sdk");

const gemini = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

function isTemporaryProviderError(error) {
    const status = error.status || error.statusCode;

    return (
        [408, 429, 500, 502, 503, 504].includes(status) ||
        /timeout|rate limit|temporarily unavailable|overloaded/i.test(
            error.message || ""
        )
    );
}

async function withFallback(primaryCall, fallbackCall) {
    try {
        return await primaryCall();
    } catch (error) {
        if (!isTemporaryProviderError(error)) {
            throw error;
        }

        console.warn("Gemini temporarily unavailable. Trying Groq...");
        return await fallbackCall();
    }
}

async function generateText(prompt) {
    return withFallback(
        async () => {
            const model = process.env.GEMINI_VISION_MODEL;

            const response = await gemini.models.generateContent({
                model,
                contents: prompt,
                config: {
                    responseMimeType: "application/json"
                }
            });

            return {
                text: response.text,
                provider: "gemini",
                model,
                inputTokens: response.usageMetadata?.promptTokenCount ?? 0,
                outputTokens: response.usageMetadata?.candidatesTokenCount ?? 0
            };
        },
        async () => {
            const model = process.env.GROQ_VISION_MODEL;

            const response = await groq.chat.completions.create({
                model,
                messages: [
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                response_format: {
                    type: "json_object"
                }
            });

            return {
                text: response.choices[0].message.content,
                provider: "groq",
                model,
                inputTokens: response.usage?.prompt_tokens ?? 0,
                outputTokens: response.usage?.completion_tokens ?? 0
            };
        }
    );
}

module.exports = {
    generateText,
    withFallback
};
