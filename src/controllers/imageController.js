const imageRepository = require("../repositories/imageRepository");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");
const imageEmbeddingService = require("../services/imageEmbeddingService");
const imageProcessingService = require("../services/imageProcessingService");
const boss = require("../config/jobQueue");
const path = require("path");
const fs = require("fs/promises");

/*// Create image record
exports.createImage = catchAsync(async (req, res, next) => {
    const { fileName, filePath } = req.body;

    if (!fileName || !filePath) {
        return next(
            new AppError("fileName and filePath are required", 400)
        );
    }

    const image = await imageRepository.createImage(
        fileName,
        filePath
    );

    res.status(201).json({
        success: true,
        data: image
    });
});*/    // we have created multer to upload image 

// Get image by ID
exports.getImage = catchAsync(async (req, res, next) => {
    const image = await imageRepository.findImageById(
        req.params.id
    );

    if (!image) {
        return next(new AppError("Image not found", 404));
    }

    res.status(200).json({
        success: true,
        data: image
    });
});

exports.generateEmbedding = catchAsync(async (req, res, next) => {
    const result = await imageEmbeddingService.generateImageEmbedding(
        req.params.id
    );

    res.status(200).json({
        success: true,
        message: "Image embedding generated successfully",
        data: result
    });
});

exports.uploadImage = catchAsync(async (req, res, next) => {
    if (!req.file) {
        return next(new AppError("Please upload an image", 400));
    }

    const image = await imageRepository.createImage(
        req.file.originalname,
        `uploads/${req.file.filename}`
    );

    res.status(201).json({
        success: true,
        message: "Image uploaded successfully",
        data: image
    });
});

exports.processImage = catchAsync(async (req, res, next) => {
    const imageId = req.params.id;

    // Check whether image exists
    const image = await imageRepository.findImageById(imageId);

    if (!image) {
        return next(new AppError("Image not found", 404));
    }

    // Add image processing job to queue
   const jobId = await boss.send( "process-image-exclusive", { imageId }, { singletonKey: imageId });

    if (!jobId) {
    return res.status(409).json({
        success: false,
        message: "Image processing is already queued or running"
    });
  }

    res.status(202).json({
        success: true,
        message: "Image processing job queued successfully",
        data: {
            jobId,
            imageId
        }
    });
});

exports.serveImage = catchAsync(async (req, res, next) => {
    const image = await imageRepository.findImageById(
        req.params.id
    );

    if (!image) {
        return next(new AppError("Image not found", 404));
    }

    const imagePath = path.resolve(process.cwd(), image.file_path);

    res.sendFile(imagePath, (error) => {
        if (error && !res.headersSent) {
            next(error);
        }
    });
});

exports.getAllImages = catchAsync(async (req, res, next) => {
    const images = await imageRepository.findAllImages();

    res.status(200).json({
        success: true,
        results: images.length,
        data: {
            images
        }
    });
});


exports.deleteImage = catchAsync(async (req, res, next) => {
    const image = await imageRepository.findImageById(req.params.id);

    if (!image) {
        return next(new AppError("Image not found", 404));
    }

    const deletedImage = await imageRepository.deleteImage(req.params.id);

    const imagePath = path.resolve(process.cwd(), image.file_path);

    try {
        await fs.unlink(imagePath);
    } catch (error) {
        console.error("Image file deletion failed:", error.message);
    }

    res.status(200).json({
        success: true,
        message: "Image and associated records deleted successfully",
        data: {
            image: deletedImage
        }
    });
});
