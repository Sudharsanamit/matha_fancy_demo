"use client";

import { useRef } from "react";
import { FrameSequence } from "@/lib/frame-sequence";
import { gsap, ScrollTrigger, useGSAP, prefersLessMotion } from "@/lib/gsap";
import type { Chapter } from "@/models/film.model";
import frames from "@/models/film.frames.json";

const GROUND = "14,3,5";
const SHIFT = { left: 0.13, right: -0.13, center: 0 } as const;

/** One drop of gold becomes thread, then a haram, then yours. Scroll is the projector. */
export function Film({ chapters }: { chapters: readonly Chapter[] }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const bead = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const el = canvas.current!, ctx = el.getContext("2d", { alpha: false })!;
    const wide = window.matchMedia("(min-width: 56.25rem)").matches;
    const set = wide ? frames.wide : frames.tall;
    const state = { frame: 0, shift: wide ? SHIFT[chapters[0].side] : 0 };
    let dirty = true;

    const film = new FrameSequence({
      count: set.count, reach: wide ? 9 : 7, anchorEvery: 14,
      url: (i) => `/film/${wide ? "wide" : "tall"}/${String(i).padStart(3, "0")}.avif`,
      onFrame: () => { dirty = true; },
    });

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      el.width = Math.round(el.clientWidth * ratio); el.height = Math.round(el.clientHeight * ratio);
      dirty = true;
    };
    const paint = () => {
      if (!dirty) return;
      dirty = false;
      const { width: w, height: h } = el;
      const scale = Math.max(w / set.width, h / set.height);
      const iw = set.width * scale, ih = set.height * scale;
      const x = (w - iw) / 2 + state.shift * w, y = (h - ih) / 2;
      const index = Math.floor(state.frame), blend = state.frame - index;
      const now = film.nearest(index);
      ctx.globalAlpha = 1;
      ctx.fillStyle = `rgb(${GROUND})`;
      ctx.fillRect(0, 0, w, h);
      if (!now) return;
      ctx.drawImage(now, x, y, iw, ih);
      // Between two stills, dissolve: scrubbing stays fluid with far fewer files.
      const next = blend > 0.02 ? film.exact(Math.min(index + 1, set.count - 1)) : null;
      if (next && next !== now) { ctx.globalAlpha = blend; ctx.drawImage(next, x, y, iw, ih); ctx.globalAlpha = 1; }
      if (!wide) return;
      // Feather the edge that the shift exposes.
      const soft = w * 0.2;
      for (const [edge, dir] of [[x, 1], [x + iw, -1]] as const) {
        if ((dir === 1 && edge <= 0) || (dir === -1 && edge >= w)) continue;
        const fade = ctx.createLinearGradient(edge, 0, edge + soft * dir, 0);
        fade.addColorStop(0, `rgba(${GROUND},1)`); fade.addColorStop(1, `rgba(${GROUND},0)`);
        ctx.fillStyle = fade;
        ctx.fillRect(dir === 1 ? edge - 2 : edge - soft, 0, soft + 2, h);
      }
    };

    const still = prefersLessMotion();
    const near = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { film.load(); near.disconnect(); } }, { rootMargin: "120% 0px" });
    near.observe(root.current!);
    const size = new ResizeObserver(resize);
    size.observe(el);
    gsap.ticker.add(paint);

    const steps = gsap.utils.toArray<HTMLElement>("[data-chapter]", root.current);
    const show = gsap.timeline({ paused: true, defaults: { ease: "none" } });
    show.to(state, { frame: set.count - 1, duration: 0.96, onUpdate: () => { film.seek(state.frame); dirty = true; } }, 0);
    chapters.forEach((chapter, i) => {
      const parts = steps[i].children;
      show.fromTo(parts, { autoAlpha: 0, y: 46 }, { autoAlpha: 1, y: 0, duration: 0.045, stagger: 0.008, ease: "power2.out" }, chapter.from);
      if (i < chapters.length - 1) show.to(parts, { autoAlpha: 0, y: -34, duration: 0.035, stagger: 0.005, ease: "power1.in" }, chapter.to - 0.04);
      if (wide && i > 0) show.to(state, { shift: SHIFT[chapter.side], duration: 0.07, ease: "sine.inOut" }, (chapters[i - 1].to + chapter.from) / 2 - 0.035);
    });
    show.to(bead.current, { left: "100%", duration: 1 }, 0);
    film.seek(0);
    if (still) { show.progress(1); film.seek(set.count - 1); }
    else ScrollTrigger.create({ animation: show, trigger: root.current, start: "top top", end: () => `+=${root.current!.offsetHeight - 2 * window.innerHeight}`, invalidateOnRefresh: false, scrub: true });

    return () => { near.disconnect(); size.disconnect(); gsap.ticker.remove(paint); film.destroy(); };
  }, { scope: root });

  return (
    <section ref={root} data-tone="dark" aria-label="How one gram becomes a haram" className="relative h-[560svh] bg-night lap:h-[640svh] motion-reduce:h-[200svh] lap:motion-reduce:h-[200svh]">
      <div className="sticky top-0 h-svh overflow-hidden">
        <canvas ref={canvas} aria-hidden className="absolute inset-x-0 top-[9svh] aspect-square w-full [mask-image:linear-gradient(transparent,#000_12%,#000_86%,transparent)] lap:top-0 lap:aspect-auto lap:h-full lap:[mask-image:none]" />
        <ol className="gutter absolute inset-0">
          {chapters.map((chapter) => (
            <li key={chapter.id} data-chapter className={`absolute inset-x-[clamp(1.25rem,4.5vw,5rem)] bottom-[13svh] lap:bottom-auto lap:top-1/2 lap:w-[26vw] lap:-translate-y-1/2 ${chapter.side === "right" ? "lap:left-auto" : "lap:right-auto"}`}>
              <p lang="ta" className="font-tamil text-xl text-gild lap:text-2xl">{chapter.tamil}</p>
              <h2 className="mt-3 text-chapter">{chapter.title}</h2>
              <p className="mt-4 max-w-[34ch] text-lede text-mist">{chapter.body}</p>
            </li>
          ))}
        </ol>
        {/* The design grows with the scroll. The weight does not. */}
        <div aria-hidden className="gutter absolute inset-x-0 bottom-[5svh]">
          <div className="relative h-px bg-gold/35">
            <div ref={bead} className="absolute left-0 top-0">
              <span className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gild" />
              <span className="absolute -top-9 -translate-x-1/2 whitespace-nowrap font-semibold text-gild">1 g</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
