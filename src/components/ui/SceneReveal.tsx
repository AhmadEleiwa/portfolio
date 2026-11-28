"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface SceneRevealProps {
  children: ReactNode;
  className?: string;
}

export function SceneReveal({ children, className = "" }: SceneRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-500 ease-out ${
        entered ? "translate-y-0 opacity-100" : "translate-y-3 opacity-85"
      } ${className}`}
    >
      {children}
    </div>
  );
}
