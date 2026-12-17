"use client";

import { useRef, type ReactNode } from "react";
import { gsap, media, useGSAP } from "@/lib/gsap";

/** Leans a control toward the cursor. For the one main action in a view. */
export function Magnetic({ children, strength = 0.3, className = "" }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(media.pointer, () => {
      const el = ref.current!;
      const x = gsap.quickTo(el, "x", { duration: 0.8, ease: "elastic.out(1,0.45)" }), y = gsap.quickTo(el, "y", { duration: 0.8, ease: "elastic.out(1,0.45)" });
      const move = (e: PointerEvent) => {
        const box = el.getBoundingClientRect();
        x((e.clientX - box.left - box.width / 2) * strength); y((e.clientY - box.top - box.height / 2) * strength);
      };
      const leave = () => { x(0); y(0); };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
    });
    return () => mm.revert();
  });
  return <div ref={ref} className={`inline-block ${className}`}>{children}</div>;
}
