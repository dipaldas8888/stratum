"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const ROLE_DASHBOARD: Record<string, string> = {
  freelancer: "/freelancer",
  vendor: "/vendor",
  company: "/company",
  admin: "/admin",
};

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/datasets", label: "Datasets" },
  { href: "/freelancers", label: "Freelancers" },
  { href: "/vendors", label: "Vendors" },
  { href: "/companies", label: "Companies" },
];

export function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "TR";

  return (
    <header className="border-b border-[#1f2631] bg-[#10141c]">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        <div className="flex flex-wrap items-center gap-6">
          <Link href="/" className="flex items-center gap-2 text-base font-bold text-white">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#162336] text-xs font-extrabold text-[#38bdf8] ring-1 ring-[#0d90ff]/40">
              ▲
            </span>
            <span>Trainly</span>
          </Link>

          <nav className="flex flex-wrap items-center gap-1 text-sm font-medium">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-md px-3 py-1.5 transition-colors ${
                    active
                      ? "bg-[#162336] text-[#38bdf8]"
                      : "text-[#9ca3af] hover:bg-[#181e28] hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3 text-sm">
          <Link
            href="/datasets"
            className="hidden items-center gap-2 rounded-md border border-[#252e3d] bg-[#161b24] px-3 py-1.5 text-xs text-[#9ca3af] hover:border-[#374357] sm:flex"
          >
            <span>Search datasets...</span>
          </Link>

          <Link
            href="/contact"
            className="rounded-md px-2.5 py-1.5 text-xs font-medium text-[#9ca3af] hover:text-white"
          >
            Contact
          </Link>

          {user ? (
            <>
              <Link
                href={ROLE_DASHBOARD[user.role] || "/"}
                className="rounded-md bg-[#0d90ff] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0b7ce0]"
              >
                Dashboard
              </Link>
              <button
                onClick={handleLogout}
                className="rounded-md border border-[#2a3342] bg-[#181e28] px-3 py-1.5 text-xs font-medium text-[#d1d5db] hover:bg-[#222a38]"
              >
                Logout
              </button>
              <span
                title={user.email}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#242c3b] text-xs font-semibold text-[#e5e7eb] ring-1 ring-[#333d4f]"
              >
                {initials}
              </span>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-md border border-[#2a3342] bg-[#181e28] px-3 py-1.5 text-xs font-medium text-[#e5e7eb] hover:bg-[#222a38]"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-[#0d90ff] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0b7ce0]"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
