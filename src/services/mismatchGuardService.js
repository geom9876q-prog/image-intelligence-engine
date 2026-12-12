
const SIMILARITY_THRESHOLD = 0.60;
const CONFIDENCE_THRESHOLD = 0.70;

function normalize(value) {
    return String(value || "")
        .toLowerCase()
        .replace(/[^\w\s]/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

function evaluateMatch(post, image) {
    const metadata = post.metadata || {};

    // Check 1: Image classification confidence
    if (
        image.confidence === null ||
        image.confidence === undefined ||
        Number(image.confidence) < CONFIDENCE_THRESHOLD
    ) {
        return {
            guardStatus: "rejected",
            reason: "Image classification confidence is too low."
        };
    }

    // Check 2: Semantic similarity
    if (
        Number(image.similarity_score) < SIMILARITY_THRESHOLD
    ) {
        return {
            guardStatus: "rejected",
            reason: "Semantic similarity is below the required threshold."
        };
    }

    // Check 3: Main subject compatibility
    const expectedSubject = normalize(metadata.main_subject);
    const detectedSubject = normalize(image.subject);

    if (
        expectedSubject &&
        detectedSubject &&
        !expectedSubject.includes(detectedSubject) &&
        !detectedSubject.includes(expectedSubject)
    ) {
        return {
            guardStatus: "rejected",
            reason: `Subject mismatch: article is about ${metadata.main_subject}, but image shows ${image.subject}.`
        };
    }

    return {
        guardStatus: "accepted",
        reason: "Image passed similarity, confidence, and subject compatibility checks."
    };
}

module.exports = {
    evaluateMatch
};
