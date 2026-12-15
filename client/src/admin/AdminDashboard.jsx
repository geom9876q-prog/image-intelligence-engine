
import { useCallback, useEffect, useRef, useState } from "react";
import {
    getAdminImages,
    deleteAdminImage,
    uploadAdminImage,
    processAdminImage
} from "../services/api";

const API_BASE_URL = `${
    import.meta.env.VITE_API_BASE_URL || "http://localhost:3000"
}/api`;

function AdminDashboard({ token, onLogout }) {
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deletingId, setDeletingId] = useState(null);
    const [processingId, setProcessingId] = useState(null);
    const [message, setMessage] = useState("");

    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");
    const [uploading, setUploading] = useState(false);

    const previewUrlRef = useRef(null);

    // Fetch images for refresh and after upload
    const fetchImages = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const result = await getAdminImages(token);
            setImages(result.data.images || []);
        } catch (err) {
            setError(err.message || "Failed to load images");
        } finally {
            setLoading(false);
        }
    }, [token]);

    // Initial fetch when token changes
    useEffect(() => {
        let active = true;

        getAdminImages(token)
            .then((result) => {
                if (active) {
                    setImages(result.data.images || []);
                    setError("");
                }
            })
            .catch((err) => {
                if (active) {
                    setError(err.message || "Failed to load images");
                }
            })
            .finally(() => {
                if (active) {
                    setLoading(false);
                }
            });

        return () => {
            active = false;
        };
    }, [token]);

    // Clean up preview URL when component unmounts
    useEffect(() => {
        return () => {
            if (previewUrlRef.current) {
                URL.revokeObjectURL(previewUrlRef.current);
            }
        };
    }, []);

    // Clear selected file and preview
    function clearPreview() {
        if (previewUrlRef.current) {
            URL.revokeObjectURL(previewUrlRef.current);
            previewUrlRef.current = null;
        }

        setPreviewUrl("");
        setSelectedFile(null);
    }

    // Handle file selection and validation
    function handleFileChange(e) {
        const file = e.target.files?.[0];

        if (!file) return;

        setError("");
        setMessage("");

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            setError("Only JPEG, PNG, and WebP images are allowed.");
            e.target.value = "";
            clearPreview();
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Image size must be 5MB or less.");
            e.target.value = "";
            clearPreview();
            return;
        }

        if (previewUrlRef.current) {
            URL.revokeObjectURL(previewUrlRef.current);
        }

        const url = URL.createObjectURL(file);

        previewUrlRef.current = url;
        setPreviewUrl(url);
        setSelectedFile(file);
    }

    // Upload selected image
    async function handleUpload() {
        if (!selectedFile) return;

        try {
            setUploading(true);
            setError("");
            setMessage("");

            await uploadAdminImage(selectedFile, token);

            clearPreview();

            const fileInput = document.getElementById("image-upload");
            if (fileInput) fileInput.value = "";

            await fetchImages();

            setMessage("Image uploaded successfully!");
        } catch (err) {
            setError(err.message || "Image upload failed");
        } finally {
            setUploading(false);
        }
    }

    // Delete image
    async function handleDelete(image) {
        const confirmed = window.confirm(
            `Are you sure you want to permanently delete "${image.file_name}"?\n\nThis action cannot be undone.`
        );

        if (!confirmed) return;

        try {
            setDeletingId(image.id);
            setError("");
            setMessage("");

            await deleteAdminImage(image.id, token);

            setImages((currentImages) =>
                currentImages.filter((item) => item.id !== image.id)
            );

            setMessage("Image deleted successfully.");
        } catch (err) {
            setError(err.message || "Failed to delete image");
        } finally {
            setDeletingId(null);
        }
    }

    // Trigger AI image processing
    async function handleProcess(image) {
        try {
            setProcessingId(image.id);
            setError("");
            setMessage("");

            const result = await processAdminImage(image.id, token);

            setMessage(
                result.message || "Image processing job queued successfully."
            );
        } catch (err) {
            setError(err.message || "Failed to start image processing");
        } finally {
            setProcessingId(null);
        }
    }

    // Manual refresh
    function handleRefresh() {
        fetchImages();
    }

    return (
        <div className="min-h-screen bg-slate-50">

            {/* Navbar */}
            <nav className="flex items-center justify-between border-b bg-white px-8 py-5 shadow-sm">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-900">
                        Image Intelligence
                    </h1>

                    <p className="text-sm text-slate-500">
                        Admin Dashboard
                    </p>
                </div>

                <button
                    onClick={onLogout}
                    className="rounded-xl bg-red-500 px-5 py-3 font-bold text-white transition hover:bg-red-600"
                >
                    Logout
                </button>
            </nav>

            <main className="mx-auto max-w-7xl px-6 py-10">

                {/* Header + Manual Refresh */}
                <div className="mb-10 flex items-center justify-between">
                    <div>
                        <h2 className="text-3xl font-extrabold text-slate-900">
                            Image Library
                        </h2>

                        <p className="mt-2 text-slate-500">
                            View and manage your uploaded images.
                        </p>
                    </div>

                    <button
                        onClick={handleRefresh}
                        disabled={loading}
                        className="rounded-xl bg-violet-600 px-5 py-3 font-bold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading ? "Refreshing..." : "↻ Refresh"}
                    </button>
                </div>

                {/* Upload Section */}
                <section className="mb-10 rounded-2xl border border-violet-100 bg-white p-7 shadow-sm">

                    <h3 className="text-xl font-extrabold text-slate-900">
                        Upload New Image
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                        Supported formats: JPEG, PNG, WebP. Maximum size: 5MB.
                    </p>

                    <div className="mt-6">
                        <input
                            id="image-upload"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleFileChange}
                            disabled={uploading}
                            className="block w-full rounded-xl border border-slate-200 p-3 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-violet-100 file:px-4 file:py-2 file:font-bold file:text-violet-700"
                        />
                    </div>

                    {/* Image Preview */}
                    {selectedFile && previewUrl && (
                        <div className="mt-6">
                            <p className="mb-3 text-sm font-bold text-slate-700">
                                Image Preview
                            </p>

                            <img
                                src={previewUrl}
                                alt="Selected upload preview"
                                className="h-64 max-w-full rounded-xl border border-slate-200 object-contain"
                            />

                            <p className="mt-2 text-sm text-slate-500">
                                {selectedFile.name}
                            </p>
                        </div>
                    )}

                    <button
                        onClick={handleUpload}
                        disabled={!selectedFile || uploading}
                        className="mt-6 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-7 py-3 font-bold text-white shadow-lg transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {uploading ? "Uploading..." : "Upload Image →"}
                    </button>

                </section>

                {/* Image Count */}
                <div className="mb-8 rounded-2xl border border-violet-100 bg-white p-6 shadow-sm">
                    <p className="text-sm font-semibold text-slate-500">
                        Total Images
                    </p>

                    <p className="mt-2 text-4xl font-extrabold text-violet-600">
                        {images.length}
                    </p>
                </div>

                {/* Success Message */}
                {message && (
                    <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-700">
                        {message}
                    </div>
                )}

                {/* Error */}
                {error && (
                    <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
                        {error}
                    </div>
                )}

                {/* Loading */}
                {loading && (
                    <div className="py-20 text-center text-lg font-semibold text-slate-500">
                        Loading image library...
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && images.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-20 text-center">
                        <p className="text-xl font-bold text-slate-700">
                            No images uploaded yet
                        </p>

                        <p className="mt-2 text-slate-500">
                            Upload images to start building your library.
                        </p>
                    </div>
                )}

                {/* Image Grid */}
                {!loading && images.length > 0 && (
                    <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">

                        {images.map((image) => (
                            <div
                                key={image.id}
                                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                            >
                                <a
                                    href={`${API_BASE_URL}/images/${image.id}/file`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <img
                                        src={`${API_BASE_URL}/images/${image.id}/file`}
                                        alt={image.caption || image.file_name}
                                        loading="lazy"
                                        className="h-64 w-full object-cover"
                                    />
                                </a>

                                <div className="p-5">
                                    <h3 className="truncate font-bold text-slate-800">
                                        {image.file_name}
                                    </h3>

                                    <p className="mt-2 text-sm text-slate-500">
                                        Subject: {image.subject || "Not classified"}
                                    </p>

                                    <p className="mt-1 text-sm text-slate-500">
                                        Category: {image.category || "N/A"}
                                    </p>

                                    <div className="mt-4 border-t border-slate-100 pt-4">
                                        <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                            Processing Status
                                        </span>

                                        <p className="mt-2 text-sm font-bold text-violet-600">
                                            {image.processing_status || "Unknown"}
                                        </p>
                                    </div>

                                    {/* Process Image Button */}
                                    <button
                                        onClick={() => handleProcess(image)}
                                        disabled={
                                            processingId === image.id ||
                                            image.processing_status === "processing"
                                        }
                                        className="mt-5 w-full rounded-xl bg-violet-600 px-4 py-3 font-bold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {processingId === image.id
                                            ? "Queuing..."
                                            : image.processing_status === "processing"
                                                ? "Processing..."
                                                : "⚡ Process Image"}
                                    </button>

                                    {/* Delete Image Button */}
                                    <button
                                        onClick={() => handleDelete(image)}
                                        disabled={deletingId === image.id}
                                        className="mt-3 w-full rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-bold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {deletingId === image.id
                                            ? "Deleting..."
                                            : "🗑 Delete Image"}
                                    </button>
                                </div>
                            </div>
                        ))}

                    </div>
                )}

            </main>
        </div>
    );
}

export default AdminDashboard;



