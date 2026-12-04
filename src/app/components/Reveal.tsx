"use client";

import { useEffect, useRef } from "react";

type Variant = "up" | "fade" | "left" | "right";

interface RevealProps {
  children: React.ReactElement<{ style?: React.CSSProperties; ref?: React.Ref<HTMLElement> }>;
  variant?: Variant;
  delay?: number;
}

const startTransform: Record<Variant, string> = {
  up:    "translateY(40px)",
  fade:  "translateY(0px)",
  left:  "translateX(-40px)",
  right: "translateX(40px)",
};

/**
 * Reveal — clones the single child element and injects scroll-triggered
 * animation via IntersectionObserver directly on that element's inline styles.
 * No wrapper div, no extra DOM node.
 */
export default function Reveal({
  children,
  variant = "up",
  delay = 0,
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Skip animation if user prefers reduced motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.opacity = "1";
      el.style.transform = "none";
      return;
    }

    // Set hidden starting state immediately (before first paint)
    el.style.opacity = "0";
    el.style.transform = startTransform[variant];
    el.style.transition = "none";

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(el);

        // One rAF to ensure the hidden state has been painted
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            el.style.transition = `opacity 0.65s cubic-bezier(0.16,1,0.3,1) ${delay}ms, transform 0.65s cubic-bezier(0.16,1,0.3,1) ${delay}ms`;
            el.style.opacity = "1";
            el.style.transform = "none";
          });
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [variant, delay]);

  // Clone child and attach ref — no wrapper element
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return <>{(require("react") as any).cloneElement(children, { ref })}</>;
}
