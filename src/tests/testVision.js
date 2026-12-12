require("dotenv").config();
console.log("MODEL FROM ENV:", process.env.GEMINI_VISION_MODEL);

const { analyzeImage } = require("../services/visionService");

async function testVision() {
    try {
        const result = await analyzeImage(
            "uploads/55fd4c56-4cb9-41e6-92ec-d1ae2abd1626.jpg"
        );

        console.log("Vision analysis successful!");
        console.log(result);

    } catch (error) {
        console.error("Vision test failed:", error.message);
    }
}

testVision();