import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/session";
import { logoutAction } from "@/lib/auth/actions";

async function AdminGate() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <div className="flex items-center justify-between border-b border-[var(--border)] pb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--muted)]">
            Dashboard
          </p>
          <h1 className="mt-1 font-heading text-2xl font-medium text-[var(--text)]">
            Signed in as {session.email}
          </h1>
        </div>

        <form action={logoutAction}>
          <button
            type="submit"
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 font-mono text-xs uppercase tracking-[0.1em] text-[var(--text)] hover:border-[var(--text)]"
          >
            Log out
          </button>
        </form>
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <main className="min-h-screen bg-[var(--bg)]">
      <Suspense fallback={<div className="p-8 font-mono text-xs text-[var(--muted)]">Loading...</div>}>
        <AdminGate />
      </Suspense>
    </main>
  );
}
