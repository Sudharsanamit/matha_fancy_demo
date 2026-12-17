"use client";

import { useRef } from "react";
import { FrameSequence } from "@/lib/frame-sequence";
import { gsap, prefersLessMotion, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { RevealText } from "@/views/motion/RevealText";

const COUNT = 60;

/** A jhumka you can turn. Scrolling moves it, dragging spins it, and it coasts to a stop. */
export function Turntable() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useGSAP((_, contextSafe) => {
    const el = canvas.current!, ctx = el.getContext("2d")!;
    const still = prefersLessMotion();
    let angle = 0, speed = 0, scrolled = 0, dragging = false, lastX = 0, visible = false, shown = -1, fresh = false;

    const spin = new FrameSequence({ count: COUNT, loop: true, reach: 7, anchorEvery: 6, url: (i) => `/spin/${String(i).padStart(3, "0")}.avif`, onFrame: () => { fresh = true; } });
    const resize = () => {
      const size = Math.round(Math.min(el.clientWidth * Math.min(window.devicePixelRatio || 1, 2), 900));
      el.width = size; el.height = size; fresh = true;
    };
    const tick = () => {
      if (!visible) return;
      if (!dragging) { angle += speed; speed *= 0.955; if (Math.abs(speed) < 0.01) speed = 0; }
      const at = (((angle + scrolled) % COUNT) + COUNT) % COUNT;
      if (Math.abs(at - shown) < 0.01 && !fresh) return;
      shown = at; fresh = false;
      spin.seek(Math.floor(at));
      const index = Math.floor(at), blend = at - index;
      const a = spin.nearest(index), b = spin.exact(index + 1);
      if (!a) return;
      ctx.globalAlpha = 1; ctx.drawImage(a, 0, 0, el.width, el.height);
      if (b && blend > 0.02) { ctx.globalAlpha = blend; ctx.drawImage(b, 0, 0, el.width, el.height); }
    };

    const near = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { spin.load(); spin.seek(0); near.disconnect(); } }, { rootMargin: "100% 0px" });
    near.observe(root.current!);
    const watcher = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    watcher.observe(el);
    const size = new ResizeObserver(resize);
    size.observe(el);
    gsap.ticker.add(tick);

    const area = stage.current!;
    const down = (e: PointerEvent) => { dragging = true; lastX = e.clientX; speed = 0; area.setPointerCapture(e.pointerId); };
    const move = contextSafe!((e: PointerEvent) => {
      if (!dragging) return;
      const step = ((e.clientX - lastX) / area.clientWidth) * COUNT * 1.15;
      lastX = e.clientX; angle += step; speed = speed * 0.5 + step * 0.5;
      gsap.to(el, { rotation: gsap.utils.clamp(-5, 5, step * -1.6), duration: 0.5, overwrite: "auto" });
    });
    const up = contextSafe!(() => { if (!dragging) return; dragging = false; gsap.to(el, { rotation: 0, duration: 1.6, ease: "elastic.out(1,0.3)", overwrite: "auto" }); });
    const key = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      speed += e.key === "ArrowRight" ? 0.45 : -0.45;
    };
    area.addEventListener("pointerdown", down);
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerup", up);
    area.addEventListener("pointercancel", up);
    area.addEventListener("keydown", key);
    if (!still) ScrollTrigger.create({ trigger: root.current, start: "top bottom", end: "bottom top", onUpdate: (self) => { scrolled = self.progress * COUNT * 0.9; } });

    return () => {
      near.disconnect(); watcher.disconnect(); size.disconnect();
      gsap.ticker.remove(tick);
      area.removeEventListener("pointerdown", down);
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerup", up);
      area.removeEventListener("pointercancel", up);
      area.removeEventListener("keydown", key);
      spin.destroy();
    };
  }, { scope: root });

  return (
    <section ref={root} data-tone="dark" className="relative z-10 overflow-hidden bg-[radial-gradient(circle_at_66%_50%,#4a1020,#230810_42%,#190608_75%)]">
      <div className="gutter grid min-h-svh items-center gap-6 py-24 lap:grid-cols-[0.8fr_1.2fr]">
        <div className="lap:order-none">
          <p lang="ta" className="font-tamil text-2xl text-gild">ஜிமிக்கி</p>
          <RevealText className="mt-3 max-w-[11ch] text-title">Finished on the side nobody checks</RevealText>
          <p className="mt-6 max-w-[38ch] text-lede text-mist">Drag the jhumka to turn it. The dome, the stones and the pearl fringe carry all the way round.</p>
        </div>
        <div ref={stage} tabIndex={0} role="img" aria-label="Gold jhumka with kemp stones and pearls. Drag, or use the left and right arrow keys, to turn it." data-cursor="Drag" className="mx-auto w-full max-w-[46rem] cursor-grab touch-pan-y select-none active:cursor-grabbing">
          <canvas ref={canvas} className="aspect-square w-full origin-top [mask-image:radial-gradient(closest-side,#000_62%,transparent)]" />
        </div>
      </div>
    </section>
  );
}
