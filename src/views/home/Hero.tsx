"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap, media, useGSAP } from "@/lib/gsap";
import { when } from "@/lib/intro";
import { Magnetic } from "@/views/motion/Magnetic";
import { RevealText } from "@/views/motion/RevealText";
import { PendantStage } from "./PendantStage";

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(media.motion, () => {
      const arrive = gsap.from("[data-arrive]", { y: 26, opacity: 0, duration: 1, stagger: 0.1, delay: 0.5, ease: "power3.out", paused: true });
      const stop = when("open", () => arrive.play());
      gsap.to("[data-copy]", { yPercent: -35, opacity: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "+=55%", scrub: true } });
      return stop;
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section ref={root} data-tone="dark" className="relative h-[180svh] motion-reduce:h-svh">
      <div className="sticky top-0 h-svh overflow-hidden bg-night">
        <PendantStage />
        <div data-copy className="gutter pointer-events-none relative z-10 flex h-full flex-col justify-end pb-9 aside:max-w-[56%] aside:pb-6 desk:justify-center desk:pb-0">
          <RevealText as="h1" on="intro" delay={0.25} className="text-hero desk:whitespace-nowrap">One gram of gold.<br />Temple grandeur.</RevealText>
          <p data-arrive className="mt-5 max-w-[36ch] text-lede text-mist aside:mt-3 desk:mt-7">Harams, chokers, jhumkas and bridal sets in 1 gram gold, from our shop on Brough Road in Erode.</p>
          <div data-arrive className="pointer-events-auto mt-7 flex flex-wrap items-center gap-x-8 gap-y-4 aside:mt-4 desk:mt-10">
            <Magnetic><Link href="/collections" className="btn btn-gold facet">See the collection</Link></Magnetic>
            <Link href="/visit" className="thread">Visit the shop</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
