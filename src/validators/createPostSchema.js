const { z } = require("zod");

const createPostSchema = z.object({
    title: z.string()
        .trim()
        .min(1, "Title cannot be empty")
        .max(200, "Title cannot exceed 200 characters"),

    content: z.string()
        .trim()
        .min(1, "Content cannot be empty")
        .max(10000, "Content cannot exceed 10000 characters")
});

module.exports = createPostSchema;
