const postEmbeddingService = require("../services/postEmbeddingService");
const postRepository = require("../repositories/postRepository");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");
const matchingService = require("../services/matchingService");
const postUnderstandingService = require("../services/postUnderstandingService");

// Create a blog post

exports.createPost = catchAsync(async (req, res, next) => {
    const { title, content } = req.body;

    // 1. Understand the post using AI
    const metadata = await postUnderstandingService.understandPost(
        title,
        content
    );

    // 2. Save post with its metadata
    const post = await postRepository.createPost(
        title,
        content,
        metadata
    );

    // 3. Generate its embedding
    const embedding = await postEmbeddingService.generatePostEmbedding(
        post.id
    );

    // 4. Return the result
    res.status(201).json({
        success: true,
        message: "Post created, understood and embedded successfully",
        data: {
            post,
            embedding
        }
    });
});


// Get a blog post by ID
exports.getPost = catchAsync(async (req, res, next) => {
    const post = await postRepository.findPostById(req.params.id);

    if (!post) {
        return next(new AppError("Post not found", 404));
    }

    res.status(200).json({
        success: true,
        data: post
    });
});

exports.generateEmbedding = catchAsync(async (req, res, next) => {
    const result = await postEmbeddingService.generatePostEmbedding(
        req.params.id
    );

    res.status(200).json({
        success: true,
        message: "Post embedding generated successfully",
        data: result
    });
});

// Find matching images for a blog post
exports.findMatchingImages = catchAsync(async (req, res, next) => {
    const post = await postRepository.findPostById(req.params.id);

    if (!post) {
        return next(new AppError("Post not found", 404));
    }

    const suggestions = await matchingService.findMatchingImages(
        req.params.id
    );

    res.status(200).json({
        success: true,
        message: "Matching images generated successfully",
        data: suggestions
    });
});
