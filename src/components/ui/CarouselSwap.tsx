"use client";

import type { ReactNode } from "react";

interface CarouselSwapProps {
  transitionId: number;
  direction: 1 | -1;
  current: ReactNode;
  previous?: ReactNode;
  className?: string;
}

export function CarouselSwap({
  transitionId,
  direction,
  current,
  previous,
  className = "",
}: CarouselSwapProps) {
  const hasTransition = transitionId > 0 && previous != null;
  const inClass =
    transitionId === 0 ? "" : direction === 1 ? "swap-in-next" : "swap-in-prev";
  const outClass = direction === 1 ? "swap-out-next" : "swap-out-prev";

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {hasTransition ? (
        <div
          key={`out-${transitionId}`}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${outClass}`}
        >
          {previous}
        </div>
      ) : null}

      <div key={`in-${transitionId}`} className={`relative h-full ${inClass}`}>
        {current}
      </div>
    </div>
  );
}
