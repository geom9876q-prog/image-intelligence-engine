const pool = require("../config/db");

// Save a recommendation
async function createSuggestion(
    postId,
    imageId,
    similarityScore,
    guardStatus,
    reason,
    rankPosition
) {
    const query = `INSERT INTO suggestions (
            post_id,
            image_id,
            similarity_score,
            guard_status,
            reason,
            rank_position
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (post_id, image_id)
        DO UPDATE SET
            similarity_score = EXCLUDED.similarity_score,
            guard_status = EXCLUDED.guard_status,
            reason = EXCLUDED.reason,
            rank_position = EXCLUDED.rank_position,
            created_at = NOW()
        RETURNING *`;

    const result = await pool.query(query, [
        postId,
        imageId,
        similarityScore,
        guardStatus,
        reason,
        rankPosition
    ]);

    return result.rows[0];
}

// Get recommendations for a particular post
async function findSuggestionsByPostId(postId) {
    const query = `
        SELECT
            s.*,
            i.file_name,
            i.file_path,
            i.subject,
            i.category
        FROM suggestions s
        JOIN images i ON s.image_id = i.id
        WHERE s.post_id = $1
        ORDER BY s.rank_position ASC
    `;

    const result = await pool.query(query, [postId]);

    return result.rows;
}

module.exports = {
    createSuggestion,
    findSuggestionsByPostId
};
