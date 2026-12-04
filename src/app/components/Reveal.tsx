"use client";

import { useEffect, useRef } from "react";

type Variant = "up" | "fade" | "left" | "right";

interface RevealProps {
  children: React.ReactNode;
  variant?: Variant;
  delay?: number;    // ms
  className?: string;
}

export default function Reveal({
  children,
  variant = "up",
  delay = 0,
  className = "",
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.style.animationDelay = `${delay}ms`;
          el.classList.add("revealed");
          observer.unobserve(el);
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [delay]);

  return (
    <div ref={ref} data-variant={variant} className={`reveal ${className}`}>
      {children}
    </div>
  );
}
