
const pool = require("../config/db");

// Approve or reject a recommendation
async function saveReview(suggestionId, decision, feedback = null) {
    const query = `
        INSERT INTO reviews (suggestion_id, decision, feedback)
        VALUES ($1, $2, $3)
        ON CONFLICT (suggestion_id)
        DO UPDATE SET
            decision = EXCLUDED.decision,
            feedback = EXCLUDED.feedback,
            reviewed_at = NOW()
        RETURNING *
    `;

    const result = await pool.query(query, [
        suggestionId,
        decision,
        feedback
    ]);

    return result.rows[0];
}

// Get the review for a recommendation
async function findReviewBySuggestionId(suggestionId) {
    const query = `
        SELECT *
        FROM reviews
        WHERE suggestion_id = $1
    `;

    const result = await pool.query(query, [suggestionId]);

    return result.rows[0] || null;
}

module.exports = {
    saveReview,
    findReviewBySuggestionId
};
