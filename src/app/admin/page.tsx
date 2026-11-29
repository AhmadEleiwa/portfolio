import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { getAdminSession } from "@/lib/auth/session";
import { getAdminStoreData } from "@/lib/content/service";
import { getStorageAdapter } from "@/lib/storage";

async function AdminDashboardLoader() {
  await connection();
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const store = await getAdminStoreData();
  const adapter = getStorageAdapter();
  return (
    <AdminDashboard
      initialStore={store}
      adminEmail={session.email}
      storageMode={adapter.mode}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] font-mono text-xs text-[var(--muted)]">
          Loading dashboard...
        </div>
      }
    >
      <AdminDashboardLoader />
    </Suspense>
  );
}
