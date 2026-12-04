"use client";

import { CSSProperties, useEffect, useRef, useState } from "react";

type Variant = "up" | "fade" | "left" | "right";

interface RevealProps {
  children: React.ReactNode;
  variant?: Variant;
  delay?: number;
  className?: string;
}

const hidden: Record<Variant, CSSProperties> = {
  up:    { opacity: 0, transform: "translateY(36px)" },
  fade:  { opacity: 0, transform: "none" },
  left:  { opacity: 0, transform: "translateX(-36px)" },
  right: { opacity: 0, transform: "translateX(36px)" },
};

const visible: CSSProperties = {
  opacity: 1,
  transform: "none",
};

export default function Reveal({
  children,
  variant = "up",
  delay = 0,
  className = "",
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    // Respect prefers-reduced-motion
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      setRevealed(true);
      return;
    }

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setRevealed(true), delay);
          observer.unobserve(el);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [delay]);

  const style: CSSProperties = {
    ...(revealed ? visible : hidden[variant]),
    transition: revealed
      ? `opacity 0.65s cubic-bezier(0.16,1,0.3,1) ${delay}ms, transform 0.65s cubic-bezier(0.16,1,0.3,1) ${delay}ms`
      : "none",
    willChange: "opacity, transform",
  };

  return (
    <div ref={ref} style={style} className={className}>
      {children}
    </div>
  );
}
