
import { useState } from "react";
import { createPost, getMatchingImages } from "./services/api";

const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL || "http://localhost:3000"}/api`;

function App() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuggestions([]);
    setSubmitted(false);
    setMessage("");

    try {
      const postResult = await createPost(title, content);
      const postId = postResult.data.post.id;

      const matchResult = await getMatchingImages(postId);

      const acceptedSuggestions = (
        matchResult.data.suggestions || []
      )
        .filter((item) => item.guard_status === "accepted")
        .slice(0, 3);

      setSuggestions(acceptedSuggestions);
      setSubmitted(true);

      setMessage(
        acceptedSuggestions.length > 0
          ? "Here are your recommended images."
          : "No confident image matches found. Try another article."
      );
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-pink-100 via-purple-100 to-sky-100 text-slate-900">

      {/* Background decorations */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 top-20 h-[450px] w-[450px] rounded-full bg-pink-400/30 blur-[100px]" />
        <div className="absolute -right-40 top-40 h-[500px] w-[500px] rounded-full bg-violet-400/30 blur-[110px]" />
        <div className="absolute bottom-0 left-1/3 h-[400px] w-[400px] rounded-full bg-cyan-300/30 blur-[100px]" />
        <div className="absolute bottom-20 right-10 h-72 w-72 rounded-full bg-orange-300/25 blur-[90px]" />
      </div>

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between border-b border-white/70 bg-white/70 px-6 py-5 shadow-sm backdrop-blur-xl md:px-12">
        <h1 className="text-xl font-extrabold md:text-2xl">
          <span className="bg-gradient-to-r from-fuchsia-600 to-violet-600 bg-clip-text text-transparent">
            Image
          </span>{" "}
          Intelligence
        </h1>

        <div className="flex items-center gap-3">
          <a
            href="/admin"
            className="rounded-full border border-violet-200 bg-white px-4 py-2 text-sm font-bold text-violet-700 shadow-sm transition hover:bg-violet-50 hover:shadow-md"
          >
            Admin Login
          </a>

          <span className="hidden rounded-full border border-violet-100 bg-white px-5 py-2 text-sm font-bold text-violet-700 shadow-sm sm:inline-block">
            ✨ AI Powered
          </span>
        </div>
      </nav>

      {/* Main container */}
      <main className="relative z-10 mx-auto max-w-7xl px-5 pb-20 pt-12 md:px-8">

        {/* Hero */}
        <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-violet-700 via-fuchsia-600 to-orange-400 px-6 py-20 text-center text-white shadow-2xl shadow-fuchsia-300/40 md:py-28">

          <div className="pointer-events-none absolute -left-20 -top-20 h-80 w-80 rounded-full bg-pink-300/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-yellow-300/30 blur-3xl" />

          <div className="relative">
            <span className="inline-block rounded-full border border-white/40 bg-white/20 px-5 py-2 text-xs font-bold uppercase tracking-widest backdrop-blur-md">
              ✨ AI-powered image discovery
            </span>

            <h2 className="mx-auto mt-8 max-w-4xl text-4xl font-black leading-tight md:text-6xl">
              Every story deserves
              <br />
              <span className="text-yellow-200">
                the perfect image.
              </span>
            </h2>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/90 md:text-lg">
              Discover visually relevant images for your articles
              with intelligent AI-powered matching.
            </p>
          </div>
        </section>

        {/* Article Form */}
        <section className="relative z-10 mx-auto -mt-10 max-w-3xl rounded-3xl border border-white bg-white p-7 shadow-2xl shadow-violet-300/40 md:p-10">

          <div className="mb-8">
            <div className="mb-3 flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-r from-fuchsia-500 to-orange-400" />
              <span className="text-xs font-bold uppercase tracking-widest text-fuchsia-600">
                Let's get started
              </span>
            </div>

            <h3 className="text-2xl font-extrabold">
              Find your perfect image
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Share your article and let AI do the searching.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Article title
              </label>

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What is your article about?"
                className="w-full rounded-xl border border-violet-100 bg-violet-50/50 px-5 py-4 outline-none transition focus:border-fuchsia-400 focus:bg-white focus:ring-4 focus:ring-fuchsia-100"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Article content
              </label>

              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write or paste your article here..."
                rows={9}
                className="w-full resize-y rounded-xl border border-violet-100 bg-violet-50/50 px-5 py-4 outline-none transition focus:border-fuchsia-400 focus:bg-white focus:ring-4 focus:ring-fuchsia-100"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-500 px-6 py-4 font-bold text-white shadow-lg shadow-fuchsia-300/40 transition hover:-translate-y-1 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Analyzing article and finding images..."
                : "Discover matching images →"}
            </button>

          </form>

          {/* Error */}
          {error && (
            <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

        </section>

        {/* Matching Results */}
        {submitted && (
          <section className="relative z-10 mx-auto mt-14 w-full max-w-7xl">

            <div className="mb-7 text-center">
              <h3 className="text-3xl font-extrabold text-slate-900">
                Your recommended images
              </h3>

              <p className="mt-2 text-slate-600">
                {message}
              </p>
            </div>

            {suggestions.length > 0 && (
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2">

                {suggestions.map((item) => {
                  const imageUrl = `${API_BASE_URL}/images/${item.image_id}/file`;

                  return (
                    <div
                      key={item.id}
                      className="w-full overflow-hidden rounded-2xl border border-white bg-white shadow-xl shadow-violet-200/40"
                    >

                      {/* Actual image with click-to-open */}
                      <a
                        href={imageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block overflow-hidden bg-violet-50"
                        title="Click to view full image"
                      >
                        <img
                          src={imageUrl}
                          alt="AI recommended image"
                          loading="lazy"
                          className="h-100 w-full cursor-pointer object-cover transition duration-300 hover:scale-[1.02]"
                        />
                      </a>

                      {/* Image details */}
                      <div className="p-6">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-slate-800">
                            Image recommendation
                          </span>

                          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                            Accepted
                          </span>
                        </div>

                        <p className="mt-3 text-sm text-slate-500">
                          Similarity score
                        </p>

                        <p className="mt-1 text-2xl font-extrabold text-fuchsia-600">
                          {(Number(item.similarity_score) * 100).toFixed(2)}%
                        </p>

                        <p className="mt-2 text-xs text-slate-400">
                          {item.reason}
                        </p>
                      </div>

                    </div>
                  );
                })}

              </div>
            )}

          </section>
        )}

        <footer className="mt-16 text-center text-sm font-medium text-slate-600">
          Powered by AI · Semantic Search · Vector Embeddings
        </footer>

      </main>
    </div>
  );
}

export default App;



