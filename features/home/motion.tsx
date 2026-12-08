"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";

/** Calls `onVisible` once, the first time the element scrolls into view. */
function useOnceVisible<T extends Element>(onVisible: () => void) {
  const ref = useRef<T>(null);
  const callback = useRef(onVisible);
  useEffect(() => {
    callback.current = onVisible;
  });
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") {
      callback.current();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          callback.current();
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return ref;
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Fades and lifts its content in when scrolled into view. Styling lives in globals.css. */
export function Reveal({
  children,
  delay = 0,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: ElementType;
}) {
  const [revealed, setRevealed] = useState(false);
  const ref = useOnceVisible<HTMLElement>(() => setRevealed(true));
  return (
    <Tag
      ref={ref}
      data-reveal=""
      data-revealed={revealed ? "" : undefined}
      className={className}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  );
}

const easeOut = (t: number) => 1 - (1 - t) ** 3;

/**
 * Counts up to `value` when scrolled into view. Screen readers get the final value once;
 * the moving digits are hidden from them. Reduced motion shows the value straight away.
 */
export function CountUp({
  value,
  duration = 1200,
  prefix = "",
  suffix = "",
}: {
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
}) {
  // The server renders the final value, so the page is right without JS.
  const [shown, setShown] = useState(value);
  const started = useRef(false);

  const ref = useOnceVisible<HTMLSpanElement>(() => {
    if (started.current || prefersReducedMotion()) return;
    started.current = true;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      setShown(Math.round(easeOut(progress) * value));
      if (progress < 1) requestAnimationFrame(tick);
    };
    setShown(0);
    requestAnimationFrame(tick);
  });

  return (
    <span ref={ref} className="tabular-nums">
      <span aria-hidden>
        {prefix}
        {shown}
        {suffix}
      </span>
      <span className="sr-only">
        {prefix}
        {value}
        {suffix}
      </span>
    </span>
  );
}
