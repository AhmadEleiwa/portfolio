import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ThemeManager } from "@/components/admin/ThemeManager";
import { getAdminSession } from "@/lib/auth/session";
import { getAdminStoreData } from "@/lib/content/service";

async function ThemeManagerLoader() {
  await connection();
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const store = await getAdminStoreData();
  return (
    <ThemeManager
      initialThemes={store.themes}
      initialActiveThemeId={store.activeThemeId}
      site={store.content.site}
      adminEmail={session.email}
    />
  );
}

export default function AdminThemePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] font-mono text-xs text-[var(--muted)]">
          Loading themes...
        </div>
      }
    >
      <ThemeManagerLoader />
    </Suspense>
  );
}
