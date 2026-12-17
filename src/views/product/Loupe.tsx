"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

const POWER = 2.6;

/** A jeweller's loupe over the photograph. Hover with a mouse, or press and drag with a finger. */
export function Loupe({ src, children }: { src: string; children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLDivElement>(null);

  useGSAP((_, contextSafe) => {
    const box = frame.current!, glass = lens.current!;
    const x = gsap.quickTo(glass, "x", { duration: 0.35, ease: "power3" }), y = gsap.quickTo(glass, "y", { duration: 0.35, ease: "power3" });
    let open = false;
    const look = contextSafe!((e: PointerEvent) => {
      const b = box.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top;
      if (!open) {
        open = true;
        glass.style.backgroundImage = `url(${src})`;
        gsap.set(glass, { x: px, y: py });
        gsap.to(glass, { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.6)", overwrite: "auto" });
      }
      x(px); y(py);
      const r = glass.offsetWidth / 2;
      glass.style.backgroundSize = `${b.width * POWER}px ${b.height * POWER}px`;
      glass.style.backgroundPosition = `${r - px * POWER}px ${r - py * POWER}px`;
    });
    const away = contextSafe!(() => { open = false; gsap.to(glass, { scale: 0.4, opacity: 0, duration: 0.3, overwrite: "auto" }); });
    box.addEventListener("pointermove", look);
    box.addEventListener("pointerdown", look);
    box.addEventListener("pointerleave", away);
    box.addEventListener("pointercancel", away);
    return () => {
      box.removeEventListener("pointermove", look);
      box.removeEventListener("pointerdown", look);
      box.removeEventListener("pointerleave", away);
      box.removeEventListener("pointercancel", away);
    };
  });

  return (
    <div ref={frame} className="relative aspect-[4/5] touch-pan-y overflow-hidden bg-blush lap:cursor-none">
      {children}
      <div ref={lens} aria-hidden className="pointer-events-none absolute left-0 top-0 size-44 -translate-x-1/2 -translate-y-1/2 rounded-full border-[5px] border-gold bg-no-repeat opacity-0 shadow-[0_18px_40px_-12px_rgb(43_11_20/0.6),inset_0_0_26px_rgb(43_11_20/0.35)] lap:size-60" />
    </div>
  );
}
