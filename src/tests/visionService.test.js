
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");

const {
    analyzeImage,
    isTemporaryProviderError
} = require("../services/visionService");

let imagePath;
let unsupportedImagePath;

const validAIResponse = {
    subject: "Laptop",
    category: "Technology",
    attributes: ["Silver", "Electronic"],
    caption: "A silver laptop on a desk",
    confidence: 0.95
};

test.before(async () => {
    const directory = await fs.mkdtemp(
        path.join(os.tmpdir(), "vision-test-")
    );

    imagePath = path.join(directory, "test.jpg");
    unsupportedImagePath = path.join(directory, "test.gif");

    await fs.writeFile(imagePath, "fake image data");
    await fs.writeFile(unsupportedImagePath, "fake image data");
});

test.after(async () => {
    await fs.rm(path.dirname(imagePath), {
        recursive: true,
        force: true
    });
});

test("should return Gemini result when Gemini succeeds", async () => {
    let groqCalled = false;

    const result = await analyzeImage(imagePath, {
        geminiAnalyzer: async () => ({
            text: JSON.stringify(validAIResponse),
            provider: "gemini",
            model: "test-model",
            inputTokens: 100,
            outputTokens: 50
        }),

        groqAnalyzer: async () => {
            groqCalled = true;
            throw new Error("Groq should not be called");
        }
    });

    assert.equal(result.provider, "gemini");
    assert.equal(result.metadata.subject, "Laptop");
    assert.equal(result.inputTokens, 100);
    assert.equal(groqCalled, false);
});

test("should fallback to Groq when Gemini returns 429", async () => {
    const result = await analyzeImage(imagePath, {
        geminiAnalyzer: async () => {
            const error = new Error("Rate limit exceeded");
            error.status = 429;
            throw error;
        },

        groqAnalyzer: async () => ({
            text: JSON.stringify(validAIResponse),
            provider: "groq",
            model: "test-groq-model",
            inputTokens: 80,
            outputTokens: 40
        })
    });

    assert.equal(result.provider, "groq");
    assert.equal(result.metadata.subject, "Laptop");
});

test("should not fallback when Gemini returns permanent error", async () => {
    let groqCalled = false;

    await assert.rejects(
        analyzeImage(imagePath, {
            geminiAnalyzer: async () => {
                const error = new Error("Invalid API key");
                error.status = 401;
                throw error;
            },

            groqAnalyzer: async () => {
                groqCalled = true;
                return {};
            }
        }),
        /Invalid API key/
    );

    assert.equal(groqCalled, false);
});

test("should reject unsupported image format", async () => {
    await assert.rejects(
        analyzeImage(unsupportedImagePath),
        /Unsupported image format/
    );
});

test("should reject invalid AI-generated JSON", async () => {
    await assert.rejects(
        analyzeImage(imagePath, {
            geminiAnalyzer: async () => ({
                text: "This is not valid JSON",
                provider: "gemini",
                model: "test-model",
                inputTokens: 10,
                outputTokens: 10
            })
        }),
        SyntaxError
    );
});

test("should identify temporary provider errors", () => {
    assert.equal(
        isTemporaryProviderError({ status: 429 }),
        true
    );

    assert.equal(
        isTemporaryProviderError({ status: 503 }),
        true
    );

    assert.equal(
        isTemporaryProviderError({ status: 401 }),
        false
    );
});
