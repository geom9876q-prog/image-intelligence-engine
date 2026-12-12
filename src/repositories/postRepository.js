
const pool = require("../config/db");

// Insert a new blog post

async function createPost(title, content, metadata) {
    const query = `
        INSERT INTO posts (title, content, metadata)
        VALUES ($1, $2, $3)
        RETURNING *
    `;

    const result = await pool.query(query, [
        title,
        content,
        JSON.stringify(metadata)
    ]);

    return result.rows[0];
}


// Find a blog post using its ID
async function findPostById(postId) {
    const query = `
        SELECT *
        FROM posts
        WHERE id = $1
    `;

    const result = await pool.query(query, [postId]);

    return result.rows[0] || null;
}

module.exports = {
    createPost,
    findPostById
};
