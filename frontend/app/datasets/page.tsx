"use client";

import { useEffect, useState } from "react";
import { datasetsApi } from "@/lib/api/endpoints";
import { useAuth } from "@/context/AuthContext";
import type { DatasetItem } from "@/types/api";

export default function DatasetsPage() {
  const { user } = useAuth();
  const [datasets, setDatasets] = useState<DatasetItem[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function loadDatasets(q?: string, cat?: string) {
    setLoading(true);
    try {
      const res = await datasetsApi.listPublic({ q, category: cat });
      setDatasets(res.data || []);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to load datasets");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDatasets();
  }, []);

  async function handleOrder(id: string) {
    setMessage("");
    try {
      await datasetsApi.orderDataset(id);
      setMessage("Dataset order created! Check your Company dashboard.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not place order");
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#1f2631] pb-5">
        <div>
          <h1 className="text-2xl font-bold text-white">Dataset Catalog</h1>
          <p className="mt-1 text-xs text-[#9ca3af]">
            Browse licensed, provenance-verified datasets ready for model training.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void loadDatasets(query, category);
          }}
          className="flex flex-wrap gap-2"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search datasets..."
            className="rounded-md border border-[#2a3342] bg-[#161b24] px-3 py-1.5 text-xs text-white placeholder-[#6b7280]"
          />
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Category (NLP, Vision)"
            className="rounded-md border border-[#2a3342] bg-[#161b24] px-3 py-1.5 text-xs text-white placeholder-[#6b7280]"
          />
          <button
            type="submit"
            className="rounded-md bg-[#0d90ff] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#0b7ce0]"
          >
            Filter
          </button>
        </form>
      </div>

      {message && (
        <div className="mt-4 rounded-lg border border-[#2a3342] bg-[#141922] p-3 text-xs text-[#e5e7eb]">
          {message}
        </div>
      )}

      {loading ? (
        <p className="mt-8 text-sm text-[#9ca3af]">Loading datasets...</p>
      ) : datasets.length === 0 ? (
        <div className="mt-8 rounded-xl border border-[#222936] bg-[#141922] p-8 text-center text-sm text-[#9ca3af]">
          No published datasets found yet. Admins can publish datasets from the Admin dashboard.
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {datasets.map((ds) => (
            <div
              key={ds._id}
              className="flex flex-col justify-between rounded-xl border border-[#222936] bg-[#141922] p-5"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#9ca3af]">
                  <span className="rounded bg-[#162840] px-2 py-0.5 font-medium text-[#38bdf8]">
                    {ds.category}
                  </span>
                  <span>
                    {ds.format} · {ds.size}
                  </span>
                </div>
                <h2 className="mt-3 text-base font-semibold text-white">{ds.title}</h2>
                <p className="mt-2 text-xs leading-relaxed text-[#9ca3af]">{ds.description}</p>
                <p className="mt-3 text-[11px] text-[#6b7280]">License: {ds.license}</p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-[#1f2631] pt-4">
                <span className="text-base font-bold text-white">${ds.price}</span>
                {user?.role === "company" ? (
                  <button
                    onClick={() => void handleOrder(ds._id)}
                    className="rounded-md bg-[#0d90ff] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0b7ce0]"
                  >
                    Order Dataset
                  </button>
                ) : (
                  <a
                    href="/contact"
                    className="rounded-md bg-[#162840] px-3 py-1.5 text-xs font-medium text-[#38bdf8] hover:bg-[#1c3554]"
                  >
                    Request Quote
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
