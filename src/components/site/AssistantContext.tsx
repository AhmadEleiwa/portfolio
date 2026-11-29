"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { PortfolioAssistant } from "./PortfolioAssistant";

interface AssistantContextValue {
  openAssistant: () => void;
}

const AssistantContext = createContext<AssistantContextValue | null>(null);

export function usePortfolioAssistant() {
  return useContext(AssistantContext);
}

export function AssistantProvider({
  siteName,
  children,
}: {
  siteName: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <AssistantContext.Provider value={{ openAssistant: () => setOpen(true) }}>
      {children}
      <PortfolioAssistant
        open={open}
        onClose={() => setOpen(false)}
        siteName={siteName}
      />
    </AssistantContext.Provider>
  );
}

export function OpenAssistantButton({
  label = "Ask AI About Me",
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  const ctx = usePortfolioAssistant();
  if (!ctx) return null;

  return (
    <button type="button" onClick={ctx.openAssistant} className={className}>
      {label}
    </button>
  );
}
