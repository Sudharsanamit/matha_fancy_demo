"use client";

import Image from "next/image";
import { useRef } from "react";
import { generalEnquiry, mapsLink } from "@/controllers/enquiry.controller";
import { gsap, media, useGSAP } from "@/lib/gsap";
import { shop } from "@/models/shop.model";
import { RevealText } from "@/views/motion/RevealText";
import { OpenNow } from "@/views/ui/OpenNow";

export function Invitation() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(media.motion, () => {
      gsap.fromTo("[data-plate]", { yPercent: -3.5, scale: 1.09 }, { yPercent: 3.5, scale: 1.09, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section ref={root} data-tone="dark" className="relative z-10 overflow-hidden bg-night">
      <div className="relative h-[70svh] overflow-hidden [mask-image:linear-gradient(#000_70%,transparent)] lap:absolute lap:inset-0 lap:h-auto lap:[mask-image:none]">
        <Image data-plate src="/hero/bride.webp" alt="A Tamil bride in a maroon silk saree wearing a gold haram, jhumkas and jasmine" fill sizes="100vw" className="object-cover object-[50%_0%]" />
        <div aria-hidden className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgb(14_3_5/0.94),rgb(14_3_5/0.5)_38%,transparent_62%)] lap:block" />
      </div>
      <div className="gutter relative flex flex-col justify-center pb-24 pt-2 lap:min-h-svh lap:py-32">
        <RevealText className="max-w-[10ch] text-title">Try it on in Erode</RevealText>
        <p className="mt-6 text-lede"><OpenNow /></p>
        <address className="mt-2 max-w-[34ch] text-lede not-italic text-mist">{shop.address.line1}, {shop.address.line2}</address>
        <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
          <a href={mapsLink()} target="_blank" rel="noopener noreferrer" className="btn btn-gold facet">Get directions</a>
          <a href={generalEnquiry()} target="_blank" rel="noopener noreferrer" className="thread">WhatsApp {shop.phoneDisplay}</a>
        </div>
      </div>
    </section>
  );
}
