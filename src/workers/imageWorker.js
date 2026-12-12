const boss = require("../config/jobQueue");
const imageProcessingService = require("../services/imageProcessingService");
const imageRepository = require("../repositories/imageRepository");

async function registerImageWorker() {


    // 1. Create dead-letter queue first
        await boss.createQueue("process-image-failed", {
            retryLimit: 3,
            retryDelay: 10,
            retryBackoff: true
        });

        // 2. Create original processing queue
        await boss.createQueue("process-image-exclusive", {
            policy: "exclusive",
            retryLimit: 3,
            retryDelay: 10,
            retryBackoff: true,
            retryDelayMax: 300,
            deadLetter: "process-image-failed"
        });

        // 3. Update existing queue configuration
        await boss.updateQueue("process-image-exclusive", {
            retryLimit: 3,
            retryDelay: 10,
            retryBackoff: true,
            retryDelayMax: 300,
            deadLetter: "process-image-failed"
        });

        await boss.work(
            "process-image-failed",
            async ([job]) => {
                const { imageId } = job.data;

                console.error(
                    `Image processing permanently failed: ${imageId}`
                );

                await imageRepository.updateImageStatus(
                    imageId,
                    "failed"
                );

                console.log(`Image marked as failed: ${imageId}`);
            }
        );

    await boss.work(
        "process-image-exclusive",
        { localConcurrency: 3 },
        async ([job]) => {
            const { imageId } = job.data;

            console.log(`Processing image: ${imageId}`);

            try {
                await imageRepository.updateImageStatus(
                    imageId,
                    "processing"
                );

                await imageProcessingService.processImage(imageId);

                console.log(`Image processing completed: ${imageId}`);

            } catch (error) {
                console.error(
                    `Image processing failed: ${error.message}`
                );

                throw error;
            }
        }
    );

    console.log("Image worker registered");
}

module.exports = registerImageWorker;
