"use client";

import { useRef } from "react";
import { GlQuad } from "@/lib/gl-quad";
import { gsap, prefersLessMotion, useGSAP } from "@/lib/gsap";
import { liquidShader } from "./liquid.shader";

/** The drop on the scale. Touch it and the reading flinches, then settles back on one gram. */
export function LiquidGold() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const reading = useRef<HTMLSpanElement>(null);

  useGSAP((_, contextSafe) => {
    const quad = GlQuad.create(canvas.current!, liquidShader, true);
    if (!quad) return;
    const still = prefersLessMotion();
    const state = { x: 0, y: 0, pull: 0, poke: 0 };
    let visible = false;
    const x = gsap.quickTo(state, "x", { duration: 0.9, ease: "power3" }), y = gsap.quickTo(state, "y", { duration: 0.9, ease: "power3" });

    const draw = (time: number) => {
      if (!visible) return;
      quad.resize(1.25);
      quad.draw({ uTime: time, uMouse: [state.x, state.y], uPull: state.pull, uPoke: state.poke });
      const flinch = state.poke * Math.sin(time * 31) * 0.021 + state.pull * 0.004 * Math.sin(time * 9);
      if (reading.current) reading.current.textContent = (1 + flinch).toFixed(3);
    };
    const move = contextSafe!((e: PointerEvent) => {
      const box = canvas.current!.getBoundingClientRect(), unit = Math.min(box.width, box.height) / 2 / 1.42;
      x((e.clientX - box.left - box.width / 2) / unit); y(-(e.clientY - box.top - box.height / 2) / unit);
      gsap.to(state, { pull: 1, duration: 0.6, overwrite: "auto" });
    });
    const leave = contextSafe!(() => { gsap.to(state, { pull: 0, duration: 1, ease: "power2.out", overwrite: "auto" }); });
    const poke = contextSafe!(() => { gsap.fromTo(state, { poke: 1 }, { poke: 0, duration: 2.2, ease: "power2.out" }); });

    const watcher = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (still && visible) draw(2); });
    watcher.observe(canvas.current!);
    const el = root.current!;
    if (!still) {
      gsap.ticker.add(draw);
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      el.addEventListener("pointerdown", poke);
      gsap.from(canvas.current, { scale: 0.55, yPercent: -30, duration: 1.4, ease: "elastic.out(1,0.6)", scrollTrigger: { trigger: el, start: "top 70%", once: true }, onStart: poke });
    }
    return () => {
      watcher.disconnect();
      gsap.ticker.remove(draw);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointerdown", poke);
      quad.destroy();
    };
  });

  return (
    <div ref={root} data-cursor="Touch" className="relative mx-auto w-full max-w-[38rem] touch-pan-y">
      <canvas ref={canvas} role="img" aria-label="A drop of liquid gold" className="relative z-10 aspect-square w-full" />
      <div aria-hidden className="absolute inset-x-[16%] bottom-[10%] h-[12%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(122_58_30/0.5),transparent)]" />
      <p aria-hidden className="relative z-10 -mt-4 text-center text-4xl font-light tabular-nums lap:text-5xl"><span ref={reading} className="inline-block min-w-[2.9em] text-right">1.000</span> g</p>
    </div>
  );
}
