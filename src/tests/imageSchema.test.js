
const test = require("node:test");
const assert = require("node:assert/strict");

const imageSchema = require("../validators/imageSchema");

test("should accept valid image metadata", () => {
    const validData = {
        subject: "Laptop",
        category: "Technology",
        attributes: ["Silver", "Electronic", "Portable"],
        caption: "A silver laptop on a desk",
        confidence: 0.95
    };

    const result = imageSchema.safeParse(validData);

    assert.equal(result.success, true);
});

test("should reject empty subject", () => {
    const invalidData = {
        subject: "",
        category: "Technology",
        attributes: ["Laptop"],
        caption: "A laptop on a desk",
        confidence: 0.95
    };

    const result = imageSchema.safeParse(invalidData);

    assert.equal(result.success, false);
});

test("should reject invalid confidence above 1", () => {
    const invalidData = {
        subject: "Laptop",
        category: "Technology",
        attributes: ["Electronic"],
        caption: "A laptop",
        confidence: 1.5
    };

    const result = imageSchema.safeParse(invalidData);

    assert.equal(result.success, false);
});

test("should reject non-string attributes", () => {
    const invalidData = {
        subject: "Laptop",
        category: "Technology",
        attributes: ["Electronic", 123],
        caption: "A laptop",
        confidence: 0.8
    };

    const result = imageSchema.safeParse(invalidData);

    assert.equal(result.success, false);
});
