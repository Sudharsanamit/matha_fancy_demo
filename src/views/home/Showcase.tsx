"use client";

import Link from "next/link";
import { useRef } from "react";
import type { PieceCard } from "@/controllers/catalogue.controller";
import { gsap, media, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { RevealText } from "@/views/motion/RevealText";
import { PiecePhoto } from "@/views/ui/PiecePhoto";
import { Price } from "@/views/ui/Price";

/** On a desktop the pieces pass on a curve, like a display turning. On a phone, a plain swipe. */
export function Showcase({ pieces }: { pieces: PieceCard[] }) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(media.desktop, () => {
      const section = root.current!, rail = track.current!;
      const cards = gsap.utils.toArray<HTMLElement>("[data-card]", rail);
      const travel = () => rail.scrollWidth - window.innerWidth;
      const measure = () => { section.style.height = `${window.innerHeight + travel()}px`; };
      measure();
      ScrollTrigger.addEventListener("refreshInit", measure);

      const lean = { v: 0 };
      const settle = gsap.quickTo(lean, "v", { duration: 0.7, ease: "power3" });
      const bend = () => {
        const middle = window.innerWidth / 2;
        for (const card of cards) {
          const box = card.parentElement!.getBoundingClientRect();
          const k = gsap.utils.clamp(-1.3, 1.3, (box.left + box.width / 2 - middle) / middle);
          card.style.transform = `perspective(1300px) translateZ(${-Math.abs(k) * 130}px) rotateY(${k * -20 + lean.v}deg)`;
          (card.firstElementChild!.firstElementChild as HTMLElement).style.transform = `scale(1.14) translateX(${k * -5}%)`;
        }
      };
      gsap.to(rail, {
        x: () => -travel(), ease: "none",
        scrollTrigger: {
          trigger: section, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true,
          onUpdate: (self) => settle(gsap.utils.clamp(-9, 9, self.getVelocity() / -320)),
          onToggle: (self) => (self.isActive ? gsap.ticker.add(bend) : gsap.ticker.remove(bend)),
        },
      });
      bend();
      const rest = () => { settle(0); };
      ScrollTrigger.addEventListener("scrollEnd", rest);
      return () => {
        gsap.ticker.remove(bend);
        ScrollTrigger.removeEventListener("refreshInit", measure);
        ScrollTrigger.removeEventListener("scrollEnd", rest);
        section.style.height = "";
        cards.forEach((card) => { card.style.transform = ""; (card.firstElementChild!.firstElementChild as HTMLElement).style.transform = ""; });
      };
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section ref={root} data-tone="light" className="relative z-10 bg-porcelain text-ink">
      <div className="overflow-hidden pb-20 lap:sticky lap:top-0 lap:flex lap:h-svh lap:items-center lap:pb-0">
        <div className="gutter pb-10 lap:hidden"><h2 className="text-title">Pieces to start with</h2></div>
        <div ref={track} className="flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 [scrollbar-width:none] lap:w-max lap:snap-none lap:items-center lap:gap-[5vw] lap:overflow-visible lap:px-[7vw] lap:pb-0 lap:motion-reduce:w-full lap:motion-reduce:overflow-x-auto lap:motion-reduce:pb-8 lap:motion-reduce:[scrollbar-color:var(--color-gold)_transparent] lap:motion-reduce:[scrollbar-width:thin]" data-lenis-prevent-touch>
          <div className="hidden w-[30vw] shrink-0 lap:block">
            <RevealText className="text-title">Pieces to start with</RevealText>
            <p className="mt-6 max-w-[32ch] text-lede">Temple, antique, Victorian and pearl. <span className="motion-reduce:hidden">Keep scrolling and the display turns.</span></p>
          </div>
          {pieces.map((piece, i) => (
            <Link key={piece.slug} href={`/jewellery/${piece.slug}`} data-cursor="View" className={`block w-[74vw] shrink-0 snap-center sm:w-[44vw] lap:w-auto ${i % 2 ? "lap:mt-[9svh]" : "lap:-mt-[5svh]"}`}>
              <div data-card className="will-change-transform">
                <div className="aspect-[4/5] overflow-hidden lap:h-[58svh]"><PiecePhoto piece={piece} sizes="(min-width: 900px) 47svh, 74vw" /></div>
                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <h3 className="text-2xl">{piece.name}</h3>
                  <p className="shrink-0"><Price value={piece.price} /></p>
                </div>
              </div>
            </Link>
          ))}
          <div className="grid w-[60vw] shrink-0 snap-center place-items-center lap:w-[26vw]">
            <Link href="/collections" className="btn btn-wine facet">See all pieces</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
