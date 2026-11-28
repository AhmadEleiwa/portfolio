"use client";

interface CarouselControlsProps {
  total: number;
  activeIndex: number;
  progress: number;
  prefersReducedMotion: boolean;
  onSelect: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
  itemLabel?: string;
}

export function CarouselControls({
  total,
  activeIndex,
  progress,
  prefersReducedMotion,
  onSelect,
  onPrev,
  onNext,
  itemLabel = "slide",
}: CarouselControlsProps) {
  if (total <= 0) return null;

  const currentCounter = String(activeIndex + 1).padStart(2, "0");
  const totalCounter = String(total).padStart(2, "0");

  return (
    <div className="mt-8 flex items-center justify-between gap-4">
      <div
        className="flex flex-1 items-center gap-2"
        role="tablist"
        aria-label={`Select ${itemLabel}`}
      >
        {Array.from({ length: total }).map((_, idx) => {
          const isActive = idx === activeIndex;
          const isPast = idx < activeIndex;
          const fillScale = isActive
            ? prefersReducedMotion
              ? 1
              : Math.max(0.06, progress)
            : isPast
              ? 1
              : 0;

          return (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`Go to ${itemLabel} ${idx + 1} of ${total}`}
              onClick={() => onSelect(idx)}
              className="group relative flex-1 py-2 transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)]"
            >
              <span className="block h-[3px] w-full overflow-hidden rounded-full bg-[var(--border)]">
                <span
                  className={`block h-full w-full origin-left rounded-full transition-opacity duration-200 ${
                    isActive ? "bg-[var(--accent-ai)]" : "bg-[var(--text)]"
                  }`}
                  style={{
                    transform: `scaleX(${fillScale})`,
                    opacity: isActive ? 1 : isPast ? 0.35 : 0,
                  }}
                />
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-3">
        <span
          className="font-mono text-xs tabular-nums text-[var(--muted)]"
          aria-hidden="true"
        >
          {currentCounter} / {totalCounter}
        </span>

        {total > 1 ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onPrev}
              aria-label={`Previous ${itemLabel}`}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-colors duration-200 hover:border-[var(--accent-ai)] hover:text-[var(--accent-ai)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)]"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M10 3.5L5.5 8L10 12.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label={`Next ${itemLabel}`}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-colors duration-200 hover:border-[var(--accent-ai)] hover:text-[var(--accent-ai)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)]"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M6 3.5L10.5 8L6 12.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
