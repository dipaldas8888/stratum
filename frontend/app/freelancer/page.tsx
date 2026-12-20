"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { DonutCard } from "@/components/DonutCard";
import { HorizontalBarCard, SummaryComparisonCard } from "@/components/BarCharts";
import { paymentsApi, workApi } from "@/lib/api/endpoints";
import type { EarningsResponse, ProjectItem, TaskItem } from "@/types/api";

export default function FreelancerDashboard() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [earnings, setEarnings] = useState<EarningsResponse | null>(null);
  const [feedback, setFeedback] = useState("");
  const [activeTab, setActiveTab] = useState("Overview");

  async function loadAll() {
    try {
      const [pRes, eRes] = await Promise.all([
        workApi.listProjects(),
        paymentsApi.getEarnings(),
      ]);
      setProjects(pRes.data || []);
      setEarnings(eRes.data);
    } catch {
      // handled gracefully
    }
    try {
      const tRes = await workApi.listAvailableTasks();
      setTasks(tRes.data || []);
    } catch {
      setTasks([]);
    }
  }

  useEffect(() => {
    void loadAll();
  }, []);

  async function handleClaim(taskId: string) {
    setFeedback("");
    try {
      await workApi.claimTask(taskId);
      setFeedback("Task claimed! Submit your annotation from your active tasks.");
      await loadAll();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Could not claim task");
    }
  }

  async function handleRequestPayout() {
    setFeedback("");
    const amount = earnings?.wallet.approvedBalance || 0;
    try {
      await paymentsApi.requestPayout(amount);
      setFeedback("Payout requested!");
      await loadAll();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Payout request failed");
    }
  }

  const pending = earnings?.wallet.pendingBalance ?? 0;
  const approved = earnings?.wallet.approvedBalance ?? 0;
  const paid = earnings?.wallet.paidBalance ?? 0;
  const totalEarned = pending + approved + paid;

  return (
    <DashboardShell
      allowedRoles={["freelancer"]}
      title="Freelancer Health &amp; Work Center"
      subtitle="Monitor available projects, task throughput, and wallet balances."
      tabs={["Overview", "Available Tasks", "Earnings"]}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      rightActions={
        <>
          <button
            type="button"
            onClick={() => void loadAll()}
            className="rounded-md border border-[#2a3342] bg-[#181e28] px-3 py-1.5 text-xs font-medium text-[#e5e7eb] hover:bg-[#222a38]"
          >
            Refresh Data
          </button>
          <button
            type="button"
            onClick={() => void handleRequestPayout()}
            className="rounded-md bg-[#0d90ff] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0b7ce0]"
          >
            Request Payout
          </button>
        </>
      }
    >
      {feedback && (
        <div className="mb-5 rounded-lg border border-[#2a3342] bg-[#141922] p-3 text-xs text-[#e5e7eb]">
          {feedback}
        </div>
      )}

      {/* 3-Column Donut KPI Row */}
      <section className="grid gap-4 md:grid-cols-3">
        <DonutCard
          percent={totalEarned > 0 ? Math.round((approved / totalEarned) * 100) : 0}
          countLabel={`$${approved.toFixed(0)}`}
          title="Approved Wallet"
          description="Cleared earnings ready for immediate payout request."
          actionLabel="Request Payout"
          onAction={() => void handleRequestPayout()}
          color="emerald"
        />
        <DonutCard
          percent={totalEarned > 0 ? Math.round((pending / totalEarned) * 100) : 0}
          countLabel={`$${pending.toFixed(0)}`}
          title="Pending Review"
          description="Submitted tasks awaiting quality assurance review."
          actionLabel="View Tasks"
          onAction={() => setActiveTab("Available Tasks")}
          color="amber"
        />
        <DonutCard
          percent={projects.length > 0 ? 100 : 0}
          countLabel={`${tasks.length}`}
          title="Available Tasks"
          description="Open annotation units across active platform projects."
          actionLabel="Browse Projects"
          onAction={() => setActiveTab("Overview")}
          color="orange"
        />
      </section>

      {/* Bottom 2-Column Analytics Grid */}
      <section className="mt-6 grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <HorizontalBarCard
            title="Active Projects &amp; Task Breakdown"
            legendLeft="Base Rate"
            legendRight="Active Pool"
            rows={
              projects.length > 0
                ? projects.map((p) => ({
                    label: p.title,
                    baseValue: Math.max(1, p.rate * 10),
                    highlightValue: Math.max(5, tasks.length * 5),
                    displayTotal: `$${p.rate} / ${p.payModel}`,
                  }))
                : [
                    {
                      label: "No active projects yet",
                      baseValue: 1,
                      highlightValue: 0,
                      displayTotal: "$0",
                    },
                  ]
            }
          />
        </div>
        <div className="lg:col-span-4">
          <SummaryComparisonCard
            title="Wallet Summary"
            subtitle={`$${totalEarned.toFixed(2)} total lifetime earnings`}
            leftLabel="Pending"
            leftValue={`$${pending.toFixed(0)}`}
            leftPercent={totalEarned > 0 ? (pending / totalEarned) * 100 : 25}
            rightLabel="Approved + Paid"
            rightValue={`$${(approved + paid).toFixed(0)}`}
            rightBadge={`+$${(approved + paid).toFixed(0)}`}
            rightPercent={totalEarned > 0 ? ((approved + paid) / totalEarned) * 100 : 50}
          />
        </div>
      </section>

      {/* Operational Lists */}
      <section className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-[#222936] bg-[#141922] p-5">
          <h2 className="text-sm font-semibold text-white">Active Projects</h2>
          <div className="mt-4 flex flex-col gap-3">
            {projects.length === 0 ? (
              <p className="text-xs text-[#6b7280]">No active projects yet.</p>
            ) : (
              projects.map((p) => (
                <div key={p._id} className="rounded-lg border border-[#1f2631] bg-[#10141c] p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-white">{p.title}</span>
                    <span className="rounded bg-[#162840] px-2 py-0.5 text-xs font-semibold text-[#38bdf8]">
                      ${p.rate} / {p.payModel}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#9ca3af]">{p.instructions}</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-[#222936] bg-[#141922] p-5">
          <h2 className="text-sm font-semibold text-white">Available Tasks</h2>
          <div className="mt-4 flex flex-col gap-3">
            {tasks.length === 0 ? (
              <p className="text-xs text-[#6b7280]">
                No available tasks right now (or account pending admin approval).
              </p>
            ) : (
              tasks.map((t) => (
                <div
                  key={t._id}
                  className="flex items-center justify-between rounded-lg border border-[#1f2631] bg-[#10141c] p-3"
                >
                  <div className="text-xs">
                    <p className="font-medium text-white">
                      {typeof t.projectId === "object" ? t.projectId.title : "Task"}
                    </p>
                    <p className="text-[#6b7280]">ID: {t._id}</p>
                  </div>
                  <button
                    onClick={() => void handleClaim(t._id)}
                    className="rounded-md bg-[#0d90ff] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0b7ce0]"
                  >
                    Claim
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </DashboardShell>
  );
}
