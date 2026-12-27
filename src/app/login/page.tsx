"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
        setLoading(false);
        return;
      }
      router.replace("/");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] w-full flex items-center justify-center bg-[#070605] text-gray-100 p-4 relative overflow-hidden">
      {/* Ambient luxury gold glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(227,179,76,0.16),transparent_55%)]" />

      <div className="relative w-full max-w-sm rounded-3xl bg-[#110e0a]/95 border border-[#E3B34C]/35 p-7 shadow-[0_25px_90px_rgba(0,0,0,0.85)] backdrop-blur-md">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#E3B34C] to-[#F26513] flex items-center justify-center shadow-lg shadow-amber-500/25 mb-3">
            <Lock className="w-6 h-6 text-[#0b0905]" />
          </div>
          <h1 className="text-xl font-extrabold tracking-tight">
            Mahiti<span className="text-[#E3B34C]">Motion</span> Studio
          </h1>
          <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Private Protected Access • RAAYA Explore
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-semibold text-gray-300 mb-1.5">
              Login ID
            </label>
            <input
              type="text"
              autoComplete="username"
              required
              value={user}
              onChange={(e) => setUser(e.target.value)}
              placeholder="Enter Login ID"
              className="w-full rounded-xl bg-black/50 border border-white/15 focus:border-[#E3B34C] px-3.5 py-2.5 text-sm text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-gray-300 mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPwd ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter Password"
                className="w-full rounded-xl bg-black/50 border border-white/15 focus:border-[#E3B34C] px-3.5 py-2.5 pr-10 text-sm text-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
              >
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-red-500/15 border border-red-500/40 px-3 py-2 text-xs text-red-300 text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#E3B34C] to-[#F26513] hover:opacity-95 disabled:opacity-70 text-[#0b0905] font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Verifying...
              </>
            ) : (
              "Unlock Studio"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
