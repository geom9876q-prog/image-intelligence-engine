
import { useState } from "react";
import { loginAdmin } from "../services/api";

function AdminLogin({ onLogin }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");


async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {

        const result = await loginAdmin(email, password);

        const token = result.data?.token || result.token;

            if (!token) {
                throw new Error("Login succeeded, but no token was returned.");
            }

            onLogin(token);

    } catch (err) {
        console.error("LOGIN ERROR:", err);
        setError(err.message || "Login failed");
    } finally {
        setLoading(false);
    }
}

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-violet-100 via-fuchsia-50 to-pink-100 px-5 py-10">

            {/* Login Card */}
            <div className="w-full max-w-xl rounded-[2rem] border border-white/80 bg-white p-10 shadow-2xl shadow-violet-300/30 sm:p-12">

                {/* Heading */}
                <div className="mb-10 text-center">
                    <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-600 text-3xl text-white shadow-lg shadow-violet-200">
                        ✦
                    </div>

                    <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
                        Admin Login
                    </h1>

                    <p className="mt-3 text-base text-slate-500">
                        Sign in to manage your image library.
                    </p>
                </div>

                {/* Login Form */}
                <form onSubmit={handleSubmit} className="space-y-7">

                    <div>
                        <label className="mb-3 block text-base font-bold text-slate-700">
                            Email Address
                        </label>

                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="admin@example.com"
                            required
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-5 py-4 text-base outline-none transition focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"
                        />
                    </div>

                    <div>
                        <label className="mb-3 block text-base font-bold text-slate-700">
                            Password
                        </label>

                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            required
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-5 py-4 text-base outline-none transition focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"
                        />
                    </div>

                    {error && (
                        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-500 px-6 py-4 text-lg font-bold text-white shadow-lg shadow-fuchsia-200 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Signing in..." : "Sign in →"}
                    </button>

                </form>

                <p className="mt-8 text-center text-sm text-slate-400">
                    Image Intelligence · Admin Portal
                </p>

            </div>
        </div>
    );
}

export default AdminLogin;
