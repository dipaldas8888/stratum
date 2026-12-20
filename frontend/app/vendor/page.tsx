"use client";

import { useEffect, useState, type FormEvent } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { DonutCard } from "@/components/DonutCard";
import { vendorApi } from "@/lib/api/endpoints";

export default function VendorDashboard() {
  const [team, setTeam] = useState<Array<Record<string, unknown>>>([]);
  const [stats, setStats] = useState<{
    teamCount: number;
    totalSubmissions: number;
    approvedSubmissions: number;
    approvalRate: number;
    wallet: { pendingBalance: number; approvedBalance: number; paidBalance: number };
  } | null>(null);
  const [inviteEmail, setInviteEmail] = useState("");
  const [message, setMessage] = useState("");

  async function loadAll() {
    try {
      const [teamRes, statsRes] = await Promise.all([
        vendorApi.getTeam(),
        vendorApi.getStats(),
      ]);
      setTeam(teamRes.data || []);
      setStats(statsRes.data);
    } catch {
      // handled gracefully
    }
  }

  useEffect(() => {
    void loadAll();
  }, []);

  async function handleInvite(e: FormEvent) {
    e.preventDefault();
    setMessage("");
    try {
      await vendorApi.inviteMember(inviteEmail);
      setInviteEmail("");
      setMessage("Team member invited!");
      await loadAll();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Invite failed");
    }
  }

  return (
    <DashboardShell
      allowedRoles={["vendor"]}
      title="Vendor Operations Center"
      subtitle="Invite team contributors, track approval rates, and manage agency earnings."
      tabs={["Overview", "Team Roster", "Quality & Earnings"]}
    >
      <section className="grid gap-4 md:grid-cols-3">
        <DonutCard
          percent={stats?.approvalRate ?? 0}
          countLabel={`${stats?.approvedSubmissions ?? 0}`}
          title="Team Approval Rate"
          description="Percentage of team submissions approved by QA reviewers."
          color="emerald"
        />
        <DonutCard
          percent={stats?.teamCount ? Math.min(100, stats.teamCount * 10) : 0}
          countLabel={`${stats?.teamCount ?? 0}`}
          title="Active Team Members"
          description="Contributors currently linked to your vendor agency."
          color="amber"
        />
        <DonutCard
          percent={100}
          countLabel={`$${(stats?.wallet.approvedBalance ?? 0).toFixed(0)}`}
          title="Consolidated Balance"
          description="Approved agency earnings ready for payout."
          color="blue"
        />
      </section>

      <section className="mt-6 rounded-xl border border-[#222936] bg-[#141922] p-6">
        <h2 className="text-sm font-semibold text-white">Invite Team Member</h2>
        <form onSubmit={handleInvite} className="mt-4 flex flex-wrap gap-3">
          <input
            type="email"
            required
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="freelancer@example.com"
            className="w-full max-w-sm rounded-md border border-[#2a3342] bg-[#1b222e] px-3 py-2 text-xs text-white placeholder-[#6b7280]"
          />
          <button
            type="submit"
            className="rounded-md bg-[#0d90ff] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0b7ce0]"
          >
            Send Invite
          </button>
        </form>
        {message && <p className="mt-3 text-xs text-emerald-400">{message}</p>}

        <div className="mt-6">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[#9ca3af]">
            Team Members ({team.length})
          </h3>
          {team.length === 0 ? (
            <p className="mt-2 text-xs text-[#6b7280]">No team members invited yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-[#1f2631] text-xs">
              {team.map((m) => (
                <li key={String(m._id)} className="flex items-center justify-between py-2.5">
                  <span className="text-[#e5e7eb]">{String(m.inviteEmail)}</span>
                  <span className="rounded bg-[#162840] px-2.5 py-0.5 font-medium capitalize text-[#38bdf8]">
                    {String(m.status)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </DashboardShell>
  );
}
