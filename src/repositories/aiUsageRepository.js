
const pool = require("../config/db");

async function logUsage({
    provider,
    model,
    operation,
    inputTokens = null,
    outputTokens = null,
    estimatedCostUsd = null
}) {
    const query = `
        INSERT INTO ai_usage_logs (
            provider,
            model,
            operation,
            input_tokens,
            output_tokens,
            estimated_cost_usd
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
    `;

    const values = [
        provider,
        model,
        operation,
        inputTokens,
        outputTokens,
        estimatedCostUsd
    ];

    const result = await pool.query(query, values);

    return result.rows[0];
}

module.exports = {
    logUsage
};
