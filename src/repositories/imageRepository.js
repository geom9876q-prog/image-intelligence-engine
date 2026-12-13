
const pool = require("../config/db");

// Insert a new image into the database
async function createImage(fileName, filePath) {
    const query = `
        INSERT INTO images (file_name, file_path)
        VALUES ($1, $2)
        RETURNING *
    `;

    const result = await pool.query(query, [fileName, filePath]);

    return result.rows[0];
}

// Find an image using its ID
async function findImageById(imageId) {
    const query = `
        SELECT *
        FROM images
        WHERE id = $1
    `;

    const result = await pool.query(query, [imageId]);

    return result.rows[0] || null;
}


async function findAllImages() {
    const query = `
        SELECT
            id,
            file_name,
            file_path,
            subject,
            category,
            attributes,
            caption,
            confidence,
            processing_status,
            classification_review_status,
            created_at,
            updated_at
        FROM images
        ORDER BY created_at DESC
    `;

    const result = await pool.query(query);

    return result.rows;
}


async function updateImageMetadata(imageId, metadata) {
    const { subject, category, attributes, caption, confidence } = metadata;

    const query = `
        UPDATE images
        SET
            subject = $2,
            category = $3,
            attributes = $4::jsonb,
            caption = $5,
            confidence = $6,
            updated_at = NOW()
        WHERE id = $1
        RETURNING *
    `;

    const result = await pool.query(query, [
        imageId,
        subject,
        category,
        JSON.stringify(attributes),
        caption,
        confidence
    ]);

    return result.rows[0] || null;
}

async function updateImageStatus(imageId, status) {
    const query = `
        UPDATE images
        SET
            processing_status = $2,
            updated_at = NOW()
        WHERE id = $1
        RETURNING *
    `;

    const result = await pool.query(query, [imageId, status]);

    return result.rows[0] || null;
}


async function deleteImage(imageId) {
    const query = `
        DELETE FROM images
        WHERE id = $1
        RETURNING *
    `;

    const result = await pool.query(query, [imageId]);

    return result.rows[0] || null;
}


module.exports = {
    createImage,
    findImageById,
    findAllImages,
    updateImageMetadata,
    updateImageStatus,
    deleteImage
};