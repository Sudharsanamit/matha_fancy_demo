"use client";

import { useRef } from "react";
import { GlQuad, loadBitmap } from "@/lib/gl-quad";
import { gsap, prefersLessMotion, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { hasPassed, signal, when } from "@/lib/intro";
import { pendantShader } from "./pendant.shader";

// Where the ruby sits in each crop of the photograph, as fractions of the image.
const WIDE = { suffix: "", aspect: 16 / 9, seat: 0.73, gem: [0.6914, 0.5686], radius: [0.0469, 0.1024] };
const TALL = { suffix: "-tall", aspect: 1500 / 1530, seat: 0.5, gem: [0.5004, 0.5686], radius: [0.085, 0.1024] };

export function PendantStage() {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const replay = useRef<() => void>(() => {});

  useGSAP((_, contextSafe) => {
    if (prefersLessMotion()) { signal("ready"); return; }
    const abort = new AbortController();
    const cut = window.matchMedia("(min-width: 56.25rem) and (orientation: landscape)").matches ? WIDE : TALL;
    const state = { drop: 1, lock: 1, ring: 0, dive: 0, light: 0.9, x: 0, y: 0 };
    let quad: GlQuad | null = null;
    let visible = true;
    let stopWaiting = () => {};

    const play = contextSafe!(() => {
      gsap.killTweensOf(state, "drop,lock,ring");
      Object.assign(state, { drop: 0, lock: 0, ring: 0 });
      gsap.timeline()
        .to(state, { drop: 1, duration: 1.25, ease: "power2.in" }, 0.15)
        .to(state, { lock: 1, duration: 0.12, ease: "none" })
        .to(state, { ring: 1, duration: 1.7, ease: "power2.out" }, "<")
        .fromTo(canvas.current, { scale: 1.012 }, { scale: 1, duration: 0.9, ease: "elastic.out(1,0.35)" }, "<");
    });
    replay.current = play;

    const draw = (time: number) => {
      if (!quad || !visible) return;
      quad.resize(1.75);
      // Crop so the gem always lands on its seat, whatever the shape of the screen.
      const seen = canvas.current!.width / canvas.current!.height / cut.aspect;
      const focus = seen < 1 ? gsap.utils.clamp(0, 1, (cut.gem[0] - cut.seat * seen) / (1 - seen)) : 0.5;
      quad.draw({ uTime: time, uMouse: [state.x, state.y], uGem: cut.gem, uGemR: cut.radius, uAspect: cut.aspect, uFocus: focus, uDrop: state.drop, uLock: state.lock, uRing: state.ring, uDive: state.dive, uLight: state.light });
    };

    Promise.all(["empty", "ruby"].map((name) => loadBitmap(`/hero/pendant-${name}${cut.suffix}.webp`, abort.signal)))
      .then(([empty, ruby]) => {
        if (abort.signal.aborted || !canvas.current) return;
        quad = GlQuad.create(canvas.current, pendantShader);
        if (!quad) return;
        quad.texture("uEmpty", empty);
        quad.texture("uRuby", ruby);
        empty.close(); ruby.close();
        // The loader is still up: wait with the setting empty. Otherwise arrive with the stone in place.
        if (!hasPassed("open")) { state.drop = 0; state.lock = 0; stopWaiting = when("open", play); }
        draw(0);
        canvas.current.style.opacity = "1";
        gsap.ticker.add(draw);
      })
      .catch(() => { /* the still photograph stays */ })
      .finally(() => { if (!abort.signal.aborted) signal("ready"); });

    const x = gsap.quickTo(state, "x", { duration: 1.1, ease: "power3" }), y = gsap.quickTo(state, "y", { duration: 1.1, ease: "power3" });
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const box = stage.current!.getBoundingClientRect();
      x(((e.clientX - box.left) / box.width) * 2 - 1); y(((e.clientY - box.top) / box.height) * 2 - 1);
    };
    window.addEventListener("pointermove", move, { passive: true });
    // No cursor: the light wanders by itself.
    const drift = window.matchMedia("(hover: none)").matches
      ? gsap.timeline({ repeat: -1, yoyo: true, defaults: { duration: 3.5, ease: "sine.inOut" } }).fromTo(state, { x: -0.6, y: -0.5 }, { x: 0.6, y: 0.1 }).to(state, { x: -0.2, y: 0.5 })
      : null;

    ScrollTrigger.create({ trigger: stage.current!.closest("section"), start: "top top", end: "bottom bottom", onUpdate: (self) => { state.dive = self.progress; } });
    const watcher = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    watcher.observe(stage.current!);

    return () => {
      abort.abort();
      stopWaiting();
      drift?.kill();
      watcher.disconnect();
      gsap.ticker.remove(draw);
      window.removeEventListener("pointermove", move);
      quad?.destroy();
    };
  });

  return (
    <div ref={stage} className="absolute inset-x-0 top-0 h-[min(calc(108svh-21.5rem),142vw)] [container-type:size] [mask-image:linear-gradient(#000_78%,transparent)] easel:mx-auto easel:max-w-[calc(108svh-21.5rem)] easel:[mask-composite:intersect] easel:[mask-image:linear-gradient(#000_88%,transparent),linear-gradient(90deg,transparent,#000_14%,#000_86%,transparent)] aside:left-[46%] aside:h-full aside:[mask-image:linear-gradient(90deg,transparent,#000_22%)] desk:h-full desk:[mask-image:none]">
      <picture>
        <source media="(min-width: 56.25rem) and (orientation: landscape)" srcSet="/hero/pendant-ruby.webp" />
        {/* Art-directed and already sized, so it skips next/image. This is the LCP image. */}
        <img src="/hero/pendant-ruby-tall.webp" alt="Temple pendant in gold with twin peacocks, a ring of kemp stones and a ruby at the centre" fetchPriority="high" className="absolute inset-0 size-full object-cover desk:object-[min(0px,calc(73cqw-122.9cqh))_50%]" />
      </picture>
      <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full opacity-0 transition-opacity duration-500" />
      <button type="button" onClick={() => replay.current()} data-cursor="Drop" aria-label="Drop the ruby into its setting again" className="absolute left-1/2 top-[57%] size-32 -translate-x-1/2 -translate-y-1/2 rounded-full desk:left-[73%] desk:size-52" />
    </div>
  );
}
