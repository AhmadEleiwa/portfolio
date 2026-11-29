"use client";

import { useState } from "react";
import { SceneReveal } from "@/components/ui/SceneReveal";
import type { ContactConfig } from "@/lib/validation/schemas";

interface ContactSceneProps {
  contact: ContactConfig;
  siteName: string;
  availability?: string;
  resumeUrl?: string;
  label?: string;
}

export function ContactScene({
  contact,
  siteName,
  availability,
  resumeUrl,
  label = "Find me",
}: ContactSceneProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  }

  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="scene flex flex-col justify-between bg-[var(--inverse-bg)] px-6 py-24 text-[var(--inverse-text)]"
    >
      <SceneReveal className="mx-auto my-auto w-full max-w-3xl">
        <div className="mb-6 flex items-center gap-2.5">
          <span
            className="h-2 w-2 rounded-full bg-[var(--accent-ai)]"
            aria-hidden="true"
          />
          <p
            id="contact-heading"
            className="font-mono text-xs uppercase tracking-[0.14em] opacity-80"
          >
            {label}
          </p>
        </div>

        {availability ? (
          <p className="mb-4 font-mono text-xs uppercase tracking-[0.08em] text-[var(--accent-ai)]">
            {availability}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-4">
          <a
            href={`mailto:${contact.email}`}
            className="inline-block break-all font-heading text-2xl font-medium tracking-tight underline-offset-8 transition-colors duration-200 hover:text-[var(--accent-ai)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--inverse-text)] sm:text-4xl"
          >
            {contact.email}
          </a>

          <button
            type="button"
            onClick={handleCopyEmail}
            className="rounded-xl border border-white/20 px-3 py-1.5 font-mono text-xs uppercase tracking-[0.08em] opacity-85 transition-all duration-200 hover:border-[var(--accent-ai)] hover:text-[var(--accent-ai)] hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--inverse-text)]"
          >
            {copied ? "Copied ✓" : "Copy"}
          </button>
        </div>

        {contact.showPhone && contact.phone ? (
          <p className="mt-4 font-mono text-sm opacity-80">{contact.phone}</p>
        ) : null}

        {contact.links.length > 0 || resumeUrl ? (
          <nav aria-label="External links" className="mt-10">
            <ul className="flex flex-wrap items-center gap-x-8 gap-y-3">
              {contact.links.map((item) => (
                <li key={`${item.label}-${item.url}`}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-sm underline-offset-4 opacity-85 transition-all duration-200 hover:text-[var(--accent-ai)] hover:underline hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--inverse-text)]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              {resumeUrl ? (
                <li>
                  <a
                    href={resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-sm underline-offset-4 opacity-85 transition-all duration-200 hover:text-[var(--accent-ai)] hover:underline hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--inverse-text)]"
                  >
                    Resume / CV
                  </a>
                </li>
              ) : null}
            </ul>
          </nav>
        ) : null}
      </SceneReveal>

      <div className="mx-auto flex w-full max-w-3xl items-center justify-between border-t border-white/15 pt-6 font-mono text-xs opacity-65">
        <span>{siteName}</span>
        <span>AI Engineer · Full-Stack</span>
      </div>
    </footer>
  );
}
