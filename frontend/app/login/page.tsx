"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/api/endpoints";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await authApi.login({ email, password });
      if (res.data?.user) {
        setUser(res.data.user);
        router.push(`/${res.data.user.role}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12">
      <h1 className="text-2xl font-bold text-white">Sign in to Trainly</h1>
      <p className="mt-1 text-xs text-[#9ca3af]">
        Access your freelancer, vendor, company, or admin command center.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-6 flex flex-col gap-4 rounded-xl border border-[#222936] bg-[#141922] p-6"
      >
        <label className="flex flex-col gap-1.5 text-xs font-medium text-[#d1d5db]">
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-md border border-[#2a3342] bg-[#1b222e] px-3 py-2 text-sm text-white"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-xs font-medium text-[#d1d5db]">
          Password
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-md border border-[#2a3342] bg-[#1b222e] px-3 py-2 text-sm text-white"
          />
        </label>

        {error && <p className="text-xs text-red-400">{error}</p>}

        <button
          disabled={loading}
          type="submit"
          className="rounded-md bg-[#0d90ff] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0b7ce0] disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>

        <p className="text-center text-xs text-[#9ca3af]">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-medium text-[#38bdf8] hover:underline">
            Register
          </Link>
        </p>
      </form>
    </div>
  );
}
