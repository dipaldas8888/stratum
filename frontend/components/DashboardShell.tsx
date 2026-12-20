"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import type { UserRole } from "@/types/api";

interface DashboardShellProps {
  allowedRoles: UserRole[];
  title: string;
  subtitle?: string;
  activeTab?: string;
  tabs?: string[];
  onTabChange?: (tab: string) => void;
  rightActions?: ReactNode;
  children: ReactNode;
}

export function DashboardShell({
  allowedRoles,
  title,
  subtitle,
  activeTab,
  tabs = ["Overview", "Operations", "Activity"],
  onTabChange,
  rightActions,
  children,
}: DashboardShellProps) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    } else if (!loading && user && !allowedRoles.includes(user.role)) {
      router.replace(`/${user.role}`);
    }
  }, [user, loading, allowedRoles, router]);

  if (loading || !user || !allowedRoles.includes(user.role)) {
    return (
      <div className="mx-auto max-w-[1400px] px-4 py-12 text-sm text-[#9ca3af]">
        Loading workspace...
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      {/* Secondary Sub-Navigation Strip (matches reference UI) */}
      <div className="border-b border-[#1f2631] bg-[#10141c]">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-6 text-xs font-medium">
            {tabs.map((tab, idx) => {
              const isActive = activeTab ? activeTab === tab : idx === 0;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => onTabChange?.(tab)}
                  className={`border-b-2 py-3 transition-colors ${
                    isActive
                      ? "border-[#0d90ff] text-[#38bdf8]"
                      : "border-transparent text-[#9ca3af] hover:text-white"
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 py-2 text-xs">
            <span className="rounded-md bg-[#181e28] px-2.5 py-1 text-[#9ca3af] ring-1 ring-[#252e3d] capitalize">
              Role: <strong className="text-white">{user.role}</strong>
            </span>
            <span
              className={`rounded-md px-2.5 py-1 font-medium capitalize ${
                user.status === "active"
                  ? "bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30"
                  : user.status === "pending"
                    ? "bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/30"
                    : "bg-red-500/15 text-red-400 ring-1 ring-red-500/30"
              }`}
            >
              {user.status}
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6">
        {/* Toolbar row */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-white">{title}</h1>
            {subtitle && <p className="mt-0.5 text-xs text-[#9ca3af]">{subtitle}</p>}
          </div>
          {rightActions && <div className="flex flex-wrap items-center gap-2">{rightActions}</div>}
        </div>

        {user.status === "pending" && user.role !== "admin" && (
          <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">
            Your account is currently <strong>pending admin approval</strong>. Once an admin
            approves your account, you can claim tasks and request payouts.
          </div>
        )}

        {children}
      </div>
    </div>
  );
}
