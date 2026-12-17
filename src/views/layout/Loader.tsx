"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { signal, when } from "@/lib/intro";
import { lockScroll, unlockScroll } from "@/lib/scroll";

const LONGEST_WAIT = 2.6;

/** A jeweller's scale settling on exactly one gram while the hero loads. */
export function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const reading = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const html = document.documentElement;
    if (html.dataset.intro !== "play") { signal("open"); return; }
    lockScroll();
    const weight = { grams: 0 };
    const show = () => { if (reading.current) reading.current.textContent = weight.grams.toFixed(3); };
    let heroReady = false, settled = false;

    const lift = () => {
      if (!heroReady || !settled) return;
      settled = false;
      try { sessionStorage.setItem("mf-intro", "1"); } catch { /* private mode: it simply plays again */ }
      gsap.timeline({ onComplete: () => { delete html.dataset.intro; } })
        .to("[data-loader-body]", { y: -30, opacity: 0, duration: 0.45, ease: "power2.in" })
        .to(root.current, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.95, ease: "expo.inOut" }, 0.2)
        .add(() => { unlockScroll(); signal("open"); }, 0.6);
    };
    gsap.timeline()
      .from("[data-loader-body]", { opacity: 0, y: 16, duration: 0.5, ease: "power2.out" })
      .to(weight, { grams: 1.018, duration: 0.95, ease: "power3.out", onUpdate: show }, 0.1)
      .to(weight, { grams: 0.996, duration: 0.2, ease: "sine.inOut", onUpdate: show })
      .to(weight, { grams: 1, duration: 0.2, ease: "sine.inOut", onUpdate: show })
      .add(() => { settled = true; lift(); });
    const stop = when("ready", () => { heroReady = true; lift(); });
    const giveUp = gsap.delayedCall(LONGEST_WAIT, () => { heroReady = true; lift(); });
    return () => { stop(); giveUp.kill(); unlockScroll(); };
  }, { scope: root });

  return (
    <div ref={root} aria-hidden className="loader fixed inset-0 z-[85] place-items-center bg-wine [clip-path:inset(0)]">
      <div data-loader-body className="flex flex-col items-center">
        <Image src="/brand/monogram.webp" alt="" width={512} height={486} loading="eager" sizes="160px" className="w-36" />
        <p className="mt-8 text-5xl font-light tabular-nums text-gild"><span ref={reading} className="inline-block min-w-[2.9em] text-right">0.000</span> g</p>
      </div>
    </div>
  );
}
