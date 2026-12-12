
const { z } = require("zod");

const postMetadataSchema = z.object({
    main_subject: z.string().trim().min(1),
    category: z.string().trim().min(1),
    topics: z.array(z.string().trim().min(1)),
    entities: z.array(z.string().trim().min(1))
});

module.exports = postMetadataSchema;
