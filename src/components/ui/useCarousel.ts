"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
  type KeyboardEvent,
  type TouchEvent,
} from "react";

function subscribeReducedMotion(callback: () => void) {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function subscribeDocumentHidden(callback: () => void) {
  if (typeof document === "undefined") return () => {};
  document.addEventListener("visibilitychange", callback);
  return () => document.removeEventListener("visibilitychange", callback);
}

function getDocumentHiddenSnapshot(): boolean {
  if (typeof document === "undefined") return false;
  return document.hidden;
}

export interface UseCarouselOptions {
  total: number;
  autoplaySeconds: number;
  paused?: boolean;
}

interface SlideState {
  index: number;
  prevIndex: number | null;
  direction: 1 | -1;
  transitionId: number;
}

export function useCarousel({
  total,
  autoplaySeconds,
  paused = false,
}: UseCarouselOptions) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [slide, setSlide] = useState<SlideState>({
    index: 0,
    prevIndex: null,
    direction: 1,
    transitionId: 0,
  });
  const [isInView, setIsInView] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isTouching, setIsTouching] = useState(false);
  const [progress, setProgress] = useState(0);

  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const elapsedRef = useRef(0);

  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );

  const isDocumentHidden = useSyncExternalStore(
    subscribeDocumentHidden,
    getDocumentHiddenSnapshot,
    () => false
  );

  const activeIndex = total > 0 ? ((slide.index % total) + total) % total : 0;
  const previousIndex =
    slide.prevIndex !== null && total > 0
      ? ((slide.prevIndex % total) + total) % total
      : null;

  const reset = useCallback(() => {
    elapsedRef.current = 0;
    setProgress(0);
    setSlide({
      index: 0,
      prevIndex: null,
      direction: 1,
      transitionId: 0,
    });
  }, []);

  const goTo = useCallback(
    (targetIndex: number) => {
      if (total <= 0) return;
      const normalized = ((targetIndex % total) + total) % total;
      elapsedRef.current = 0;
      setProgress(0);
      setSlide((prev) => {
        const current = ((prev.index % total) + total) % total;
        if (normalized === current) return prev;
        return {
          index: normalized,
          prevIndex: current,
          direction: normalized > current ? 1 : -1,
          transitionId: prev.transitionId + 1,
        };
      });
    },
    [total]
  );

  const next = useCallback(() => {
    if (total <= 1) return;
    elapsedRef.current = 0;
    setProgress(0);
    setSlide((prev) => {
      const current = ((prev.index % total) + total) % total;
      return {
        index: (current + 1) % total,
        prevIndex: current,
        direction: 1,
        transitionId: prev.transitionId + 1,
      };
    });
  }, [total]);

  const prev = useCallback(() => {
    if (total <= 1) return;
    elapsedRef.current = 0;
    setProgress(0);
    setSlide((prev) => {
      const current = ((prev.index % total) + total) % total;
      return {
        index: (current - 1 + total) % total,
        prevIndex: current,
        direction: -1,
        transitionId: prev.transitionId + 1,
      };
    });
  }, [total]);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInView(entry.isIntersecting);
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const isPaused = paused || isHovered || isFocused || isTouching || isDocumentHidden;
  const isPlaying =
    total > 1 && isInView && !isPaused && !prefersReducedMotion && autoplaySeconds > 0;

  useEffect(() => {
    if (!isPlaying) return;

    const durationMs = Math.max(2000, autoplaySeconds * 1000);
    let lastTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const delta = now - lastTime;
      lastTime = now;
      elapsedRef.current += delta;

      if (elapsedRef.current >= durationMs) {
        elapsedRef.current = 0;
        setProgress(0);
        setSlide((prev) => {
          const current = ((prev.index % total) + total) % total;
          return {
            index: (current + 1) % total,
            prevIndex: current,
            direction: 1,
            transitionId: prev.transitionId + 1,
          };
        });
        return;
      }

      setProgress(Math.min(1, elapsedRef.current / durationMs));
      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [isPlaying, autoplaySeconds, total, activeIndex]);

  const onMouseEnter = useCallback(() => setIsHovered(true), []);
  const onMouseLeave = useCallback(() => setIsHovered(false), []);

  const onFocusCapture = useCallback(() => setIsFocused(true), []);
  const onBlurCapture = useCallback((event: FocusEvent<HTMLElement>) => {
    const nextTarget = event.relatedTarget as Node | null;
    if (!event.currentTarget.contains(nextTarget)) {
      setIsFocused(false);
    }
  }, []);

  const onTouchStart = useCallback((event: TouchEvent<HTMLElement>) => {
    setIsTouching(true);
    const touch = event.touches[0];
    if (touch) {
      touchStartXRef.current = touch.clientX;
      touchStartYRef.current = touch.clientY;
    }
  }, []);

  const onTouchEnd = useCallback(
    (event: TouchEvent<HTMLElement>) => {
      setIsTouching(false);
      const startX = touchStartXRef.current;
      const startY = touchStartYRef.current;
      touchStartXRef.current = null;
      touchStartYRef.current = null;

      if (startX === null || startY === null) return;
      const touch = event.changedTouches[0];
      if (!touch) return;

      const dx = touch.clientX - startX;
      const dy = touch.clientY - startY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        if (dx < 0) next();
        else prev();
      }
    },
    [next, prev]
  );

  const onTouchCancel = useCallback(() => {
    setIsTouching(false);
    touchStartXRef.current = null;
    touchStartYRef.current = null;
  }, []);

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        next();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        prev();
      } else if (event.key === "Home") {
        event.preventDefault();
        goTo(0);
      } else if (event.key === "End") {
        event.preventDefault();
        goTo(total - 1);
      }
    },
    [next, prev, goTo, total]
  );

  return {
    containerRef,
    activeIndex,
    previousIndex,
    direction: slide.direction,
    transitionId: slide.transitionId,
    progress: prefersReducedMotion ? 1 : progress,
    isPlaying,
    isPaused,
    prefersReducedMotion,
    next,
    prev,
    goTo,
    reset,
    interactionProps: {
      onMouseEnter,
      onMouseLeave,
      onFocusCapture,
      onBlurCapture,
      onTouchStart,
      onTouchEnd,
      onTouchCancel,
      onKeyDown,
    },
  };
}
