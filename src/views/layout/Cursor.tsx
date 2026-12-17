"use client";

import { useRef } from "react";
import { gsap, media, useGSAP } from "@/lib/gsap";

/**
 * A gold ring that trails the real cursor. It opens into a label over anything with
 * data-cursor="…". The system cursor stays, so nothing depends on it.
 */
export function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(media.pointer, () => {
      const el = ring.current!;
      const x = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3" }), y = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3" });
      let state = "";
      const onMove = (event: PointerEvent) => {
        x(event.clientX); y(event.clientY);
        const target = event.target instanceof Element ? event.target : null;
        const text = target?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor ?? "";
        const next = text || (target?.closest("a,button,summary") ? "link" : "idle");
        if (next === state) return;
        state = next;
        if (text) label.current!.textContent = text;
        gsap.to(el, { opacity: 1, width: text ? 92 : next === "link" ? 52 : 30, height: text ? 92 : next === "link" ? 52 : 30, backgroundColor: text ? "rgba(240,208,138,1)" : "rgba(240,208,138,0)", duration: 0.45, ease: "power3.out", overwrite: "auto" });
        gsap.to(label.current, { opacity: text ? 1 : 0, duration: 0.2 });
      };
      const onLeave = () => { state = ""; gsap.to(el, { opacity: 0, duration: 0.3 }); };
      const press = (scale: number) => () => gsap.to(el, { scale, duration: 0.3, ease: "power3.out" });
      const down = press(0.82), up = press(1);
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      window.addEventListener("pointerdown", down);
      window.addEventListener("pointerup", up);
      return () => {
        window.removeEventListener("pointermove", onMove);
        document.documentElement.removeEventListener("pointerleave", onLeave);
        window.removeEventListener("pointerdown", down);
        window.removeEventListener("pointerup", up);
      };
    });
    return () => mm.revert();
  });

  return (
    <div ref={ring} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[70] grid size-[30px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-gold opacity-0">
      <span ref={label} className="text-[0.9375rem] font-semibold text-night opacity-0" />
    </div>
  );
}
