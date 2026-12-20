"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/DashboardShell";
import { DonutCard } from "@/components/DonutCard";
import { companyApi } from "@/lib/api/endpoints";
import type { InquiryItem, OrderItem, QuoteItem } from "@/types/api";

export default function CompanyDashboard() {
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [quotes, setQuotes] = useState<QuoteItem[]>([]);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [message, setMessage] = useState("");

  async function loadAll() {
    try {
      const [inq, qts, ord] = await Promise.all([
        companyApi.getInquiries(),
        companyApi.getQuotes(),
        companyApi.getOrders(),
      ]);
      setInquiries(inq.data || []);
      setQuotes(qts.data || []);
      setOrders(ord.data || []);
    } catch {
      // handled gracefully
    }
  }

  useEffect(() => {
    void loadAll();
  }, []);

  async function handleAcceptQuote(quoteId: string) {
    setMessage("");
    try {
      await companyApi.acceptQuote(quoteId);
      setMessage("Quote accepted! Order created.");
      await loadAll();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not accept quote");
    }
  }

  return (
    <DashboardShell
      allowedRoles={["company"]}
      title="Company Data Portal"
      subtitle="Track inquiries, accept quotes, and manage dataset or annotation orders."
      tabs={["Overview", "Inquiries & Quotes", "Orders"]}
      rightActions={
        <>
          <Link
            href="/datasets"
            className="rounded-md border border-[#2a3342] bg-[#181e28] px-3 py-1.5 text-xs font-medium text-[#e5e7eb] hover:bg-[#222a38]"
          >
            Dataset Catalog
          </Link>
          <Link
            href="/contact"
            className="rounded-md bg-[#0d90ff] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0b7ce0]"
          >
            New Inquiry
          </Link>
        </>
      }
    >
      {message && (
        <div className="mb-5 rounded-lg border border-[#2a3342] bg-[#141922] p-3 text-xs text-[#e5e7eb]">
          {message}
        </div>
      )}

      <section className="grid gap-4 md:grid-cols-3">
        <DonutCard
          percent={inquiries.length > 0 ? 100 : 0}
          countLabel={`${inquiries.length}`}
          title="Submitted Inquiries"
          description="Custom data collection and annotation requests."
          color="amber"
        />
        <DonutCard
          percent={quotes.length > 0 ? 100 : 0}
          countLabel={`${quotes.length}`}
          title="Active Quotes"
          description="Admin-issued pricing proposals ready for review."
          color="blue"
        />
        <DonutCard
          percent={orders.length > 0 ? 100 : 0}
          countLabel={`${orders.length}`}
          title="Dataset &amp; Project Orders"
          description="Active and delivered data deliverables."
          color="emerald"
        />
      </section>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <section className="rounded-xl border border-[#222936] bg-[#141922] p-5">
          <h2 className="text-sm font-semibold text-white">Inquiries ({inquiries.length})</h2>
          <div className="mt-3 flex flex-col gap-2 text-xs">
            {inquiries.length === 0 ? (
              <p className="text-[#6b7280]">No inquiries yet.</p>
            ) : (
              inquiries.map((i) => (
                <div key={i._id} className="rounded-lg border border-[#1f2631] bg-[#10141c] p-3">
                  <p className="font-medium capitalize text-white">
                    {i.type.replaceAll("_", " ")}
                  </p>
                  <p className="mt-0.5 text-[#9ca3af]">Status: {i.status}</p>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-xl border border-[#222936] bg-[#141922] p-5">
          <h2 className="text-sm font-semibold text-white">Quotes ({quotes.length})</h2>
          <div className="mt-3 flex flex-col gap-2 text-xs">
            {quotes.length === 0 ? (
              <p className="text-[#6b7280]">No quotes yet.</p>
            ) : (
              quotes.map((q) => (
                <div key={q._id} className="rounded-lg border border-[#1f2631] bg-[#10141c] p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">${q.amount}</span>
                    <span className="capitalize text-[#38bdf8]">{q.status}</span>
                  </div>
                  <p className="mt-1 text-[#9ca3af]">{q.terms}</p>
                  {q.status === "sent" && (
                    <button
                      onClick={() => void handleAcceptQuote(q._id)}
                      className="mt-2 rounded bg-[#0d90ff] px-3 py-1 text-xs font-semibold text-white hover:bg-[#0b7ce0]"
                    >
                      Accept Quote
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-xl border border-[#222936] bg-[#141922] p-5">
          <h2 className="text-sm font-semibold text-white">Orders ({orders.length})</h2>
          <div className="mt-3 flex flex-col gap-2 text-xs">
            {orders.length === 0 ? (
              <p className="text-[#6b7280]">No orders yet.</p>
            ) : (
              orders.map((o) => (
                <div key={o._id} className="rounded-lg border border-[#1f2631] bg-[#10141c] p-3">
                  <p className="font-medium text-white">
                    {o.datasetId?.title || "Custom Project Order"} — ${o.amount}
                  </p>
                  <p className="mt-0.5 capitalize text-[#9ca3af]">
                    Status: {o.status.replaceAll("_", " ")}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
