
require("dotenv").config();

const fs = require("fs/promises");
const path = require("path");
const { GoogleGenAI } = require("@google/genai");
const Groq = require("groq-sdk");
const imageSchema = require("../validators/imageSchema");

const gemini = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

const PROMPT = `
Analyze this image and return JSON with:
subject: main subject
category: image category
attributes: array of visual attributes
caption: concise image description
confidence: number between 0 and 1

Return only valid JSON.
`;

function isTemporaryProviderError(error) {
    const status = Number(
        error.status ||
        error.statusCode ||
        error.response?.status ||
        error.error?.code
    );

    const message = String(error.message || "");

    return (
        [408, 429, 500, 502, 503, 504].includes(status) ||
        /UNAVAILABLE|RESOURCE_EXHAUSTED/.test(message) ||
        /"code"\s*:\s*(429|500|502|503|504)/.test(message)
    );
}

async function analyzeWithGemini(imageBuffer, mimeType) {
    const response = await gemini.models.generateContent({
        model: process.env.GEMINI_VISION_MODEL,
        contents: [
            { text: PROMPT },
            {
                inlineData: {
                    mimeType,
                    data: imageBuffer.toString("base64")
                }
            }
        ],
        config: {
            responseMimeType: "application/json"
        }
    });

    return {
        text: response.text,
        provider: "gemini",
        model: process.env.GEMINI_VISION_MODEL,
        inputTokens: response.usageMetadata?.promptTokenCount ?? 0,
        outputTokens: response.usageMetadata?.candidatesTokenCount ?? 0
    };
}

async function analyzeWithGroq(imageBuffer, mimeType) {
    const base64Image = imageBuffer.toString("base64");

    const response = await groq.chat.completions.create({
        model: process.env.GROQ_VISION_MODEL,
        messages: [
            {
                role: "user",
                content: [
                    {
                        type: "text",
                        text: PROMPT
                    },
                    {
                        type: "image_url",
                        image_url: {
                            url: `data:${mimeType};base64,${base64Image}`
                        }
                    }
                ]
            }
        ],
        response_format: {
            type: "json_object"
        },
        temperature: 0.2,
        max_completion_tokens: 1024
    });

    return {
        text: response.choices[0].message.content,
        provider: "groq",
        model: process.env.GROQ_VISION_MODEL,
        inputTokens: response.usage?.prompt_tokens ?? 0,
        outputTokens: response.usage?.completion_tokens ?? 0
    };
}

// Accept provider functions as dependencies.
async function analyzeImage(imagePath, providers = {}) {
    const {
        geminiAnalyzer = analyzeWithGemini,
        groqAnalyzer = analyzeWithGroq
    } = providers;

    const absolutePath = path.resolve(imagePath);
    const imageBuffer = await fs.readFile(absolutePath);

    const extension = path.extname(imagePath).toLowerCase();

    const mimeTypes = {
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".png": "image/png",
        ".webp": "image/webp"
    };

    const mimeType = mimeTypes[extension];

    if (!mimeType) {
        throw new Error("Unsupported image format");
    }

    let rawResponse;

    try {
        console.log("Trying Gemini Vision...");

        rawResponse = await geminiAnalyzer(imageBuffer, mimeType);

        console.log("Gemini Vision succeeded.");
    } catch (error) {
        if (!isTemporaryProviderError(error)) {
            throw error;
        }

        console.warn("Gemini temporarily unavailable. Switching to Groq...");

        rawResponse = await groqAnalyzer(imageBuffer, mimeType);

        console.log("Groq Vision succeeded.");
    }

    const parsedResponse = JSON.parse(rawResponse.text);

    const validatedData = imageSchema.parse(parsedResponse);

    return {
        metadata: validatedData,
        provider: rawResponse.provider,
        model: rawResponse.model,
        inputTokens: rawResponse.inputTokens,
        outputTokens: rawResponse.outputTokens
    };
}

module.exports = {
    analyzeImage,
    isTemporaryProviderError
};
