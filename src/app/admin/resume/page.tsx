import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ResumeBuilder } from "@/components/admin/ResumeBuilder";
import { getAdminSession } from "@/lib/auth/session";
import { getAdminStoreData } from "@/lib/content/service";
import { createDefaultResume } from "@/lib/resume/defaults";

async function ResumeBuilderLoader() {
  await connection();
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const store = await getAdminStoreData();
  const initialResume = store.resume ?? createDefaultResume(store.content);
  return (
    <ResumeBuilder
      initialResume={initialResume}
      portfolioContent={store.content}
      adminEmail={session.email}
    />
  );
}

export default function AdminResumePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] font-mono text-xs text-[var(--muted)]">
          Loading resume builder...
        </div>
      }
    >
      <ResumeBuilderLoader />
    </Suspense>
  );
}
