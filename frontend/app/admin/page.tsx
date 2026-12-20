"use client";

import { useEffect, useState, type FormEvent } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { DonutCard } from "@/components/DonutCard";
import { HorizontalBarCard, SummaryComparisonCard } from "@/components/BarCharts";
import { adminApi } from "@/lib/api/endpoints";
import type { AuthUser, InquiryItem, UserStatus } from "@/types/api";

export default function AdminDashboard() {
  const [overview, setOverview] = useState<{
    totalUsers: number;
    activeProjects: number;
    reviewBacklog: number;
    pendingPayouts: number;
    revenue: number;
  } | null>(null);
  const [users, setUsers] = useState<Array<AuthUser & { _id: string }>>([]);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [projectTitle, setProjectTitle] = useState("");
  const [projectInstructions, setProjectInstructions] = useState("");
  const [projectRate, setProjectRate] = useState("2");
  const [message, setMessage] = useState("");

  async function loadAll() {
    try {
      const [ov, us, inq] = await Promise.all([
        adminApi.getOverview(),
        adminApi.listUsers(),
        adminApi.listInquiries(),
      ]);
      setOverview(ov.data);
      setUsers(us.data || []);
      setInquiries(inq.data || []);
    } catch {
      // handled gracefully
    }
  }

  useEffect(() => {
    void loadAll();
  }, []);

  async function handleStatusChange(userId: string, status: UserStatus) {
    setMessage("");
    try {
      await adminApi.updateUserStatus(userId, status);
      setMessage(`Updated user status to ${status}`);
      await loadAll();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to update user");
    }
  }

  async function handleCreateProject(e: FormEvent) {
    e.preventDefault();
    setMessage("");
    try {
      await adminApi.createProject({
        title: projectTitle,
        instructions: projectInstructions,
        dataType: "text_classification",
        payModel: "per_task",
        rate: Number(projectRate) || 1,
      });
      setProjectTitle("");
      setProjectInstructions("");
      setMessage("Project created!");
      await loadAll();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to create project");
    }
  }

  const activeUsers = users.filter((u) => u.status === "active").length;
  const pendingUsers = users.filter((u) => u.status === "pending").length;
  const totalUsers = overview?.totalUsers || users.length || 1;

  return (
    <DashboardShell
      allowedRoles={["admin"]}
      title="Platform Health Center"
      subtitle="Approve accounts, manage projects, review work, and monitor revenue."
      tabs={["Onboarding", "Projects & Tasks", "Data Health Center", "Payouts"]}
      activeTab="Data Health Center"
      rightActions={
        <button
          type="button"
          onClick={() => void loadAll()}
          className="rounded-md bg-[#0d90ff] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0b7ce0]"
        >
          Refresh Metrics
        </button>
      }
    >
      {/* 3-Column Donut Health Row */}
      <section className="grid gap-4 md:grid-cols-3">
        <DonutCard
          percent={Math.round((activeUsers / totalUsers) * 100)}
          countLabel={`${activeUsers}`}
          title="Approved Accounts"
          description={`${pendingUsers} accounts currently awaiting admin verification.`}
          color="amber"
        />
        <DonutCard
          percent={overview?.reviewBacklog ? Math.min(100, overview.reviewBacklog * 10) : 0}
          countLabel={`${overview?.reviewBacklog ?? 0}`}
          title="Review Backlog"
          description="Submitted worker tasks queued for quality review."
          color="emerald"
        />
        <DonutCard
          percent={overview?.pendingPayouts ? Math.min(100, overview.pendingPayouts * 20) : 0}
          countLabel={`${overview?.pendingPayouts ?? 0}`}
          title="Pending Payouts"
          description="Withdrawal requests waiting for admin approval."
          color="orange"
        />
      </section>

      {message && (
        <div className="mt-5 rounded-lg border border-[#2a3342] bg-[#141922] p-3 text-xs text-[#e5e7eb]">
          {message}
        </div>
      )}

      {/* 2-Column Analytics Grid */}
      <section className="mt-6 grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <HorizontalBarCard
            title="Platform Role Distribution"
            legendLeft="Pending"
            legendRight="Active"
            rows={(["freelancer", "vendor", "company", "admin"] as const).map((r) => {
              const roleUsers = users.filter((u) => u.role === r);
              const act = roleUsers.filter((u) => u.status === "active").length;
              const pend = roleUsers.filter((u) => u.status !== "active").length;
              return {
                label: r.charAt(0).toUpperCase() + r.slice(1) + "s",
                baseValue: pend,
                highlightValue: act,
                displayTotal: `${roleUsers.length}`,
              };
            })}
          />
        </div>
        <div className="lg:col-span-4">
          <SummaryComparisonCard
            title="Revenue Summary"
            subtitle={`$${(overview?.revenue ?? 0).toFixed(2)} total order volume`}
            leftLabel="Active Projects"
            leftValue={`${overview?.activeProjects ?? 0}`}
            leftPercent={Math.min(90, (overview?.activeProjects ?? 1) * 15)}
            rightLabel="Revenue"
            rightValue={`$${(overview?.revenue ?? 0).toFixed(0)}`}
            rightBadge={`+$${(overview?.revenue ?? 0).toFixed(0)}`}
            rightPercent={75}
          />
        </div>
      </section>

      {/* Management Panels */}
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-[#222936] bg-[#141922] p-5">
          <h2 className="text-sm font-semibold text-white">User Approvals</h2>
          <div className="mt-4 flex flex-col gap-2.5 text-xs">
            {users.map((u) => (
              <div
                key={u._id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#1f2631] bg-[#10141c] p-3"
              >
                <div>
                  <p className="font-medium text-white">
                    {u.name} <span className="text-[#9ca3af]">({u.role})</span>
                  </p>
                  <p className="text-[#6b7280]">{u.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-[#181e28] px-2 py-0.5 capitalize text-[#d1d5db]">
                    {u.status}
                  </span>
                  {u.status !== "active" && (
                    <button
                      onClick={() => void handleStatusChange(u._id, "active")}
                      className="rounded bg-emerald-600 px-2.5 py-1 font-medium text-white hover:bg-emerald-500"
                    >
                      Approve
                    </button>
                  )}
                  {u.status !== "suspended" && u.role !== "admin" && (
                    <button
                      onClick={() => void handleStatusChange(u._id, "suspended")}
                      className="rounded bg-red-600 px-2.5 py-1 font-medium text-white hover:bg-red-500"
                    >
                      Suspend
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-5">
          <div className="rounded-xl border border-[#222936] bg-[#141922] p-5">
            <h2 className="text-sm font-semibold text-white">Create Project</h2>
            <form onSubmit={handleCreateProject} className="mt-4 flex flex-col gap-3 text-xs">
              <input
                required
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                placeholder="Project title"
                className="rounded-md border border-[#2a3342] bg-[#1b222e] px-3 py-2 text-white placeholder-[#6b7280]"
              />
              <textarea
                required
                rows={3}
                value={projectInstructions}
                onChange={(e) => setProjectInstructions(e.target.value)}
                placeholder="Annotation instructions"
                className="rounded-md border border-[#2a3342] bg-[#1b222e] px-3 py-2 text-white placeholder-[#6b7280]"
              />
              <input
                type="number"
                min="0"
                step="0.5"
                value={projectRate}
                onChange={(e) => setProjectRate(e.target.value)}
                placeholder="Rate per task ($)"
                className="rounded-md border border-[#2a3342] bg-[#1b222e] px-3 py-2 text-white"
              />
              <button
                type="submit"
                className="rounded-md bg-[#0d90ff] px-4 py-2 font-semibold text-white hover:bg-[#0b7ce0]"
              >
                Publish Project
              </button>
            </form>
          </div>

          <div className="rounded-xl border border-[#222936] bg-[#141922] p-5">
            <h2 className="text-sm font-semibold text-white">
              Recent Inquiries ({inquiries.length})
            </h2>
            <div className="mt-3 flex flex-col gap-2 text-xs">
              {inquiries.slice(0, 5).map((inq) => (
                <div
                  key={inq._id}
                  className="rounded-lg border border-[#1f2631] bg-[#10141c] p-2.5"
                >
                  <p className="font-medium text-white">
                    {inq.companyName} — {inq.contactEmail}
                  </p>
                  <p className="mt-0.5 text-[#9ca3af]">{inq.message}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
