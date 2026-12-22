"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/lib/auth/actions";

interface AdminNavProps {
  email: string;
}

export function AdminNav({ email }: AdminNavProps) {
  const pathname = usePathname();

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-5">
          <Link
            href="/admin"
            className="font-heading text-sm font-medium tracking-tight text-[var(--text)]"
          >
            Portfolio Admin
          </Link>

          <nav aria-label="Admin sections" className="flex items-center gap-1">
            <Link
              href="/admin"
              className={`rounded-lg px-2.5 py-1 font-mono text-xs uppercase tracking-[0.1em] ${
                pathname === "/admin"
                  ? "bg-[var(--inverse-bg)] text-[var(--inverse-text)]"
                  : "text-[var(--muted)] hover:text-[var(--text)]"
              }`}
            >
              Content
            </Link>
            <Link
              href="/admin/theme"
              className={`rounded-lg px-2.5 py-1 font-mono text-xs uppercase tracking-[0.1em] ${
                pathname?.startsWith("/admin/theme")
                  ? "bg-[var(--inverse-bg)] text-[var(--inverse-text)]"
                  : "text-[var(--muted)] hover:text-[var(--text)]"
              }`}
            >
              Themes
            </Link>
            <Link
              href="/admin/resume"
              className={`rounded-lg px-2.5 py-1 font-mono text-xs uppercase tracking-[0.1em] ${
                pathname?.startsWith("/admin/resume")
                  ? "bg-[var(--inverse-bg)] text-[var(--inverse-text)]"
                  : "text-[var(--muted)] hover:text-[var(--text)]"
              }`}
            >
              Resume
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <span className="hidden font-mono text-xs text-[var(--muted)] md:inline">
            {email}
          </span>
          <Link
            href="/"
            className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--text)] underline-offset-4 hover:underline"
          >
            View site
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono text-xs uppercase tracking-[0.1em] text-[var(--text)] hover:border-[var(--text)]"
            >
              Log out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
