"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import type { Family } from "@/controllers/catalogue.controller";
import { gsap, media, useGSAP } from "@/lib/gsap";
import { RevealText } from "@/views/motion/RevealText";

/** Six families as one big index. On a desktop the photograph follows the cursor and swings with it. */
export function Families({ families }: { families: Family[] }) {
  const root = useRef<HTMLElement>(null);
  const float = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(media.pointer, () => {
      const el = float.current!, rows = gsap.utils.toArray<HTMLElement>("[data-row]", root.current), photos = gsap.utils.toArray<HTMLElement>("[data-photo]", el);
      const x = gsap.quickTo(el, "x", { duration: 0.75, ease: "power3" }), y = gsap.quickTo(el, "y", { duration: 0.75, ease: "power3" }), r = gsap.quickTo(el, "rotation", { duration: 0.7, ease: "power3" });
      let lastX = 0, order = 1;
      const list = root.current!.querySelector("ul")!;
      const move = (e: PointerEvent) => { x(e.clientX); y(e.clientY); r(gsap.utils.clamp(-14, 14, (e.clientX - lastX) * 0.7)); lastX = e.clientX; };
      const enter = (i: number) => () => {
        gsap.to(el, { scale: 1, opacity: 1, duration: 0.5, ease: "power3.out", overwrite: "auto" });
        photos[i].style.zIndex = String(++order);
        gsap.fromTo(photos[i], { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 0.65, ease: "expo.out" });
        gsap.fromTo(photos[i].firstElementChild, { scale: 1.35 }, { scale: 1, duration: 0.9, ease: "expo.out" });
        rows.forEach((row, k) => gsap.to(row, { opacity: k === i ? 1 : 0.35, duration: 0.35 }));
        gsap.to(rows[i].querySelector("[data-name]"), { x: 28, duration: 0.6, ease: "expo.out" });
      };
      const exit = (i: number) => () => { gsap.to(rows[i].querySelector("[data-name]"), { x: 0, duration: 0.6, ease: "expo.out" }); };
      const leave = () => { gsap.to(el, { scale: 0.6, opacity: 0, duration: 0.35, overwrite: "auto" }); gsap.to(rows, { opacity: 1, duration: 0.35 }); };
      const bound = rows.map((row, i) => { const on = enter(i), off = exit(i); row.addEventListener("pointerenter", on); row.addEventListener("pointerleave", off); return () => { row.removeEventListener("pointerenter", on); row.removeEventListener("pointerleave", off); }; });
      list.addEventListener("pointermove", move);
      list.addEventListener("pointerleave", leave);
      return () => { bound.forEach((off) => off()); list.removeEventListener("pointermove", move); list.removeEventListener("pointerleave", leave); };
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section ref={root} data-tone="light" className="gutter relative z-10 bg-porcelain py-24 text-ink lap:py-36">
      <RevealText className="max-w-[14ch] text-title">Six families, one roof</RevealText>
      <ul className="mt-12 lap:mt-20">
        {families.map((family) => (
          <li key={family.id} data-row className="border-t border-ink/20 last:border-b">
            <Link href={`/collections#${family.id}`} className="grid grid-cols-[5.5rem_1fr] items-center gap-5 py-4 lap:grid-cols-[1.25fr_0.6fr_1fr] lap:gap-8 lap:py-6">
              <span className="relative aspect-square overflow-hidden lap:hidden"><Image src={family.cover} alt="" fill sizes="88px" className="object-cover" /></span>
              <span data-name className="font-display text-[clamp(1.9rem,4.4vw,4.5rem)] leading-tight">{family.name}</span>
              <span lang="ta" className="hidden font-tamil text-2xl text-ink/75 lap:block">{family.tamil}</span>
              <span className="col-start-2 -mt-4 max-w-[34ch] text-ink/80 lap:col-start-auto lap:mt-0">{family.line}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div ref={float} aria-hidden className="pointer-events-none fixed left-0 top-0 z-40 hidden h-96 w-[19rem] -translate-x-1/2 -translate-y-1/2 scale-60 opacity-0 lap:block">
        {families.map((family) => (
          <div key={family.id} data-photo className="absolute inset-0 overflow-hidden [clip-path:inset(100%_0_0_0)]"><Image src={family.cover} alt="" fill sizes="304px" className="object-cover" /></div>
        ))}
      </div>
    </section>
  );
}
