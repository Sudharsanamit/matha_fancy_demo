"use client";

import { useRef, type ReactNode } from "react";
import { gsap, media, SplitText, useGSAP } from "@/lib/gsap";
import { when } from "@/lib/intro";

type Props = { as?: "h1" | "h2" | "h3" | "p"; children: ReactNode; className?: string; on?: "scroll" | "intro"; delay?: number; id?: string };

/** Lines rise out of their own baseline, once. Re-splits itself when the layout changes. */
export function RevealText({ as: Tag = "h2", children, className, on = "scroll", delay = 0, id }: Props) {
  const ref = useRef<HTMLHeadingElement & HTMLParagraphElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(media.motion, () => {
      let stop = () => {};
      let shown = false;
      const split = SplitText.create(ref.current, {
        type: "lines", mask: "lines", linesClass: "line", autoSplit: true,
        onSplit: (self) => {
          self.masks.forEach((m) => (m as HTMLElement).classList.add("line-mask"));
          if (shown) return;
          const rise = gsap.from(self.lines, {
            yPercent: 118, rotate: 2.5, transformOrigin: "0 100%", duration: 1.15, delay, stagger: 0.09, ease: "expo.out",
            paused: on === "intro", onStart: () => { shown = true; },
            ...(on === "scroll" && { scrollTrigger: { trigger: ref.current, start: "top 86%", once: true } }),
          });
          if (on === "intro") { stop(); stop = when("open", () => rise.play()); }
          return rise;
        },
      });
      return () => { stop(); split.revert(); };
    });
    return () => mm.revert();
  }, { scope: ref });

  return <Tag ref={ref} id={id} className={className}>{children}</Tag>;
}
