
module.exports = (err, req, res, next) => {
    err.statusCode = err.statusCode || 500;
    err.status = err.status || "error";

    const isProduction = process.env.NODE_ENV === "production";

    // Log the actual error for debugging
    console.error(err);

    res.status(err.statusCode).json({
        success: false,
        status: err.status,
        message: isProduction && err.statusCode === 500
            ? "Something went wrong. Please try again later."
            : err.message
    });
};
