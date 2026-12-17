"use client";

import { useRef } from "react";
import { FrameSequence } from "@/lib/frame-sequence";
import { gsap, prefersLessMotion, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { RevealText } from "@/views/motion/RevealText";

/** Stills cover half a turn, front (0) to back (HALF). Mirrored, the same stills bring it round again. */
const HALF = 60;
const COUNT = HALF * 2;
/** How much of a full turn one pass through the screen is worth. */
const PASS = 0.9;

/** A jhumka you can turn. Scrolling moves it, dragging spins it, and it coasts to a stop. */
export function Turntable() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useGSAP((_, contextSafe) => {
    const el = canvas.current!, ctx = el.getContext("2d")!;
    const still = prefersLessMotion();
    let angle = 0, speed = 0, dragging = false, lastX = 0, visible = false, shown = -1, fresh = false;

    const spin = new FrameSequence({ count: HALF + 1, reach: 8, anchorEvery: 6, url: (i) => `/jhumka/${String(i).padStart(3, "0")}.avif`, onFrame: () => { fresh = true; } });
    const resize = () => {
      const size = Math.round(Math.min(el.clientWidth * Math.min(window.devicePixelRatio || 1, 2), 900));
      el.width = size; el.height = size; fresh = true;
    };
    // The turn follows the jhumka itself up the screen at one steady rate, and meets your eye halfway.
    // On a phone it sits low, under the words, so there it faces you a little before the middle.
    let face = 0.5;
    const pass = still ? null : ScrollTrigger.create({
      trigger: stage.current, start: "top bottom", end: "bottom top",
      onRefresh: () => {
        const low = window.matchMedia("(min-width: 56.25rem)").matches ? 0.5 : 0.6;
        const box = stage.current!.offsetHeight, view = window.innerHeight;
        face = ((1 - low) * view + box / 2) / (view + box);
      },
    });
    const facing = () => (pass ? (pass.progress - face) * PASS * COUNT : 0);

    const viewAt = (step: number) => { const at = step % COUNT; return at <= HALF ? { file: at, flip: false } : { file: COUNT - at, flip: true }; };
    const paint = (image: ImageBitmap, flip: boolean, alpha: number) => {
      ctx.setTransform(flip ? -1 : 1, 0, 0, 1, flip ? el.width : 0, 0);
      ctx.globalAlpha = alpha;
      ctx.drawImage(image, 0, 0, el.width, el.height);
    };
    const tick = () => {
      if (!visible) return;
      if (!dragging) { angle += speed; speed *= 0.955; if (Math.abs(speed) < 0.02) speed = 0; }
      const at = (((angle + facing()) % COUNT) + COUNT) % COUNT;
      if (Math.abs(at - shown) < 0.01 && !fresh) return;
      shown = at; fresh = false;
      const index = Math.floor(at), blend = at - index;
      const now = viewAt(index), next = viewAt(index + 1);
      spin.seek(now.file);
      const a = spin.nearest(now.file), b = spin.exact(next.file);
      if (!a) return;
      paint(a, now.flip, 1);
      if (b && blend > 0.02) paint(b, next.flip, blend);
    };

    const near = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { spin.load(); spin.seek(0); near.disconnect(); } }, { rootMargin: "100% 0px" });
    near.observe(root.current!);
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      // Out of sight, forget the last drag, so the next visit meets its face again.
      if (!visible && !dragging) { angle = 0; speed = 0; }
    });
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
      gsap.to(el, { rotation: gsap.utils.clamp(-5, 5, step * -0.8), duration: 0.5, overwrite: "auto" });
    });
    const up = contextSafe!(() => { if (!dragging) return; dragging = false; gsap.to(el, { rotation: 0, duration: 1.6, ease: "elastic.out(1,0.3)", overwrite: "auto" }); });
    const key = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      speed += e.key === "ArrowRight" ? 0.9 : -0.9;
    };
    area.addEventListener("pointerdown", down);
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerup", up);
    area.addEventListener("pointercancel", up);
    area.addEventListener("keydown", key);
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
