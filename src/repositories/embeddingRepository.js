const pool = require("../config/db");

// Save or update an image embedding
async function saveImageEmbedding(imageId, embedding, modelName) {
    const query = `
        INSERT INTO image_embeddings (image_id, embedding, model_name)
        VALUES ($1, $2, $3)
        ON CONFLICT (image_id)
        DO UPDATE SET
            embedding = EXCLUDED.embedding,
            model_name = EXCLUDED.model_name,
            created_at = NOW()
        RETURNING *
    `;

    const result = await pool.query(query, [
        imageId,
        JSON.stringify(embedding),
        modelName
    ]);

    return result.rows[0];
}

// Save or update a post embedding
async function savePostEmbedding(postId, embedding, modelName) {
    const query = `
        INSERT INTO post_embeddings (post_id, embedding, model_name)
        VALUES ($1, $2, $3)
        ON CONFLICT (post_id)
        DO UPDATE SET
            embedding = EXCLUDED.embedding,
            model_name = EXCLUDED.model_name,
            created_at = NOW()
        RETURNING *
    `;

    const result = await pool.query(query, [
        postId,
        JSON.stringify(embedding),
        modelName
    ]);

    return result.rows[0];
};

async function findSimilarImagesForPost(postId, limit = 5) {
    const query = `
        SELECT
            i.id AS image_id,
            i.file_name,
            i.subject,
            i.category,
            i.attributes,
            i.caption,
            i.confidence,
            1 - (ie.embedding <=> pe.embedding) AS similarity_score
        FROM post_embeddings pe
        CROSS JOIN image_embeddings ie
        JOIN images i ON i.id = ie.image_id
        WHERE pe.post_id = $1
        AND i.processing_status = 'completed'
        ORDER BY ie.embedding <=> pe.embedding ASC
        LIMIT $2
    `;

    const result = await pool.query(query, [postId, limit]);

    return result.rows;
};



module.exports = {
    saveImageEmbedding,
    savePostEmbedding,
    findSimilarImagesForPost
};
