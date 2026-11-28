import Link from "next/link";
import { LoginForm } from "@/components/admin/LoginForm";

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-6 py-12">
      <div className="w-full max-w-sm rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8">
        <div className="mb-6 flex items-center justify-between">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--muted)]">
            Admin
          </p>
          <Link
            href="/"
            className="font-mono text-xs text-[var(--muted)] underline-offset-4 hover:text-[var(--text)] hover:underline"
          >
            View site
          </Link>
        </div>

        <h1 className="mb-6 font-heading text-2xl font-medium tracking-tight text-[var(--text)]">
          Sign in
        </h1>

        <LoginForm />
      </div>
    </main>
  );
}
