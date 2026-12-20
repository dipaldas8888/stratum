"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/api/endpoints";
import type { UserRole } from "@/types/api";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Exclude<UserRole, "admin">>("freelancer");
  const [verificationToken, setVerificationToken] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await authApi.register({ name, email, password, role });
      if (res.data?.verificationToken) {
        setVerificationToken(res.data.verificationToken);
        setMessage("Account created! Click 'Verify Email Now' below to activate login.");
      } else {
        setMessage("Account created! Please check your email for the verification link.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyNow() {
    setError("");
    try {
      await authApi.verifyEmail(verificationToken);
      router.push("/login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed");
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12">
      <h1 className="text-2xl font-bold text-white">Create your Trainly account</h1>
      <p className="mt-1 text-xs text-[#9ca3af]">
        Choose your account type to get started.
      </p>

      <form
        onSubmit={handleRegister}
        className="mt-6 flex flex-col gap-4 rounded-xl border border-[#222936] bg-[#141922] p-6"
      >
        <label className="flex flex-col gap-1.5 text-xs font-medium text-[#d1d5db]">
          Account Type
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as Exclude<UserRole, "admin">)}
            className="rounded-md border border-[#2a3342] bg-[#1b222e] px-3 py-2 text-sm text-white"
          >
            <option value="freelancer">Freelancer (Individual Contributor)</option>
            <option value="vendor">Vendor (Annotation Team / Agency)</option>
            <option value="company">Company (AI Customer)</option>
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-xs font-medium text-[#d1d5db]">
          Full Name / Company Name
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-md border border-[#2a3342] bg-[#1b222e] px-3 py-2 text-sm text-white"
          />
        </label>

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
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-md border border-[#2a3342] bg-[#1b222e] px-3 py-2 text-sm text-white"
          />
        </label>

        {error && <p className="text-xs text-red-400">{error}</p>}
        {message && <p className="text-xs text-emerald-400">{message}</p>}

        {verificationToken ? (
          <button
            type="button"
            onClick={() => void handleVerifyNow()}
            className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500"
          >
            Verify Email Now &amp; Go to Login
          </button>
        ) : (
          <button
            disabled={loading}
            type="submit"
            className="rounded-md bg-[#0d90ff] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0b7ce0] disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        )}

        <p className="text-center text-xs text-[#9ca3af]">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-[#38bdf8] hover:underline">
            Log in
          </Link>
        </p>
      </form>
    </div>
  );
}
