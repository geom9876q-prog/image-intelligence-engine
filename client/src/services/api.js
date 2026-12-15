
const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL || "http://localhost:3000"}/api`;

export async function createPost(title, content) {
    const response = await fetch(`${API_BASE_URL}/posts`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ title, content })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Failed to create post");
    }

    return data;
}

export async function getMatchingImages(postId) {
    const response = await fetch(
        `${API_BASE_URL}/posts/${postId}/match-images`,
        { method: "POST" }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Failed to find matching images");
    }

    return data;
}


export async function loginAdmin(email, password) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Admin login failed");
    }

    return data;
}

export async function getAdminImages(token) {
    const response = await fetch(`${API_BASE_URL}/images`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Failed to fetch images");
    }

    return data;
}


export async function deleteAdminImage(imageId, token) {
    const response = await fetch(`${API_BASE_URL}/images/${imageId}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Failed to delete image");
    }

    return data;
}


export async function uploadAdminImage(file, token) {
    const formData = new FormData();

    formData.append("image", file);

    const response = await fetch(`${API_BASE_URL}/images/upload`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`
        },
        body: formData
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Image upload failed");
    }

    return data;
}


export async function processAdminImage(imageId, token) {
    const response = await fetch(
        `${API_BASE_URL}/images/${imageId}/process`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Failed to start image processing"
        );
    }

    return data;
}




