"use client";

import { useState, type FormEvent } from "react";
import { companyApi } from "@/lib/api/endpoints";

export default function ContactPage() {
  const [form, setForm] = useState({
    contactName: "",
    contactEmail: "",
    companyName: "",
    type: "annotation_project",
    budget: "",
    message: "",
  });
  const [status, setStatus] = useState<{ ok?: string; err?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatus({});
    try {
      await companyApi.submitInquiry(form);
      setStatus({ ok: "Inquiry submitted! Our team will respond with a quote soon." });
      setForm({
        contactName: "",
        contactEmail: "",
        companyName: "",
        type: "annotation_project",
        budget: "",
        message: "",
      });
    } catch (err) {
      setStatus({ err: err instanceof Error ? err.message : "Failed to submit inquiry" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl flex-1 px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-bold text-white">Submit an Inquiry</h1>
      <p className="mt-1 text-xs text-[#9ca3af]">
        Need custom data collection, an annotation workforce, or a dataset license? Tell us
        about your project.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-6 flex flex-col gap-4 rounded-xl border border-[#222936] bg-[#141922] p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-xs font-medium text-[#d1d5db]">
            Your Name
            <input
              required
              value={form.contactName}
              onChange={(e) => setForm({ ...form, contactName: e.target.value })}
              className="rounded-md border border-[#2a3342] bg-[#1b222e] px-3 py-2 text-sm text-white"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-medium text-[#d1d5db]">
            Work Email
            <input
              required
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              className="rounded-md border border-[#2a3342] bg-[#1b222e] px-3 py-2 text-sm text-white"
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-xs font-medium text-[#d1d5db]">
            Company Name
            <input
              required
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              className="rounded-md border border-[#2a3342] bg-[#1b222e] px-3 py-2 text-sm text-white"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-medium text-[#d1d5db]">
            Inquiry Type
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="rounded-md border border-[#2a3342] bg-[#1b222e] px-3 py-2 text-sm text-white"
            >
              <option value="annotation_project">Annotation Project</option>
              <option value="custom_data_collection">Custom Data Collection</option>
              <option value="dataset_purchase">Dataset Purchase</option>
              <option value="partnership">Partnership</option>
            </select>
          </label>
        </div>

        <label className="flex flex-col gap-1.5 text-xs font-medium text-[#d1d5db]">
          Estimated Budget (Optional)
          <input
            value={form.budget}
            onChange={(e) => setForm({ ...form, budget: e.target.value })}
            placeholder="e.g. $5,000 - $15,000"
            className="rounded-md border border-[#2a3342] bg-[#1b222e] px-3 py-2 text-sm text-white placeholder-[#6b7280]"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-xs font-medium text-[#d1d5db]">
          Project Details
          <textarea
            required
            rows={4}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="Describe data type, volume, timeline, and quality requirements..."
            className="rounded-md border border-[#2a3342] bg-[#1b222e] px-3 py-2 text-sm text-white placeholder-[#6b7280]"
          />
        </label>

        {status.ok && <p className="text-xs text-emerald-400">{status.ok}</p>}
        {status.err && <p className="text-xs text-red-400">{status.err}</p>}

        <button
          disabled={submitting}
          type="submit"
          className="rounded-md bg-[#0d90ff] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0b7ce0] disabled:opacity-50"
        >
          {submitting ? "Submitting..." : "Send Inquiry"}
        </button>
      </form>
    </div>
  );
}
