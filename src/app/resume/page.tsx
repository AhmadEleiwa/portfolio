import { Suspense } from "react";
import { connection } from "next/server";
import { ResumePrintClient } from "@/components/resume/ResumePrintClient";
import { getPublicPortfolioState } from "@/lib/content/service";
import { createDefaultResume } from "@/lib/resume/defaults";
import { getStorageAdapter } from "@/lib/storage";

async function ResumeLoader() {
  await connection();
  const [{ content }, store] = await Promise.all([
    getPublicPortfolioState(),
    getStorageAdapter().readStore(),
  ]);
  const resume = store.resume ?? createDefaultResume(content);
  return <ResumePrintClient resume={resume} />;
}

export default function ResumePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] font-mono text-xs text-[var(--muted)]">
          Loading resume...
        </div>
      }
    >
      <ResumeLoader />
    </Suspense>
  );
}
