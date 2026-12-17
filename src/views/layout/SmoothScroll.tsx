"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { gsap, prefersLessMotion, ScrollTrigger } from "@/lib/gsap";
import { getLenis, setLenis } from "@/lib/scroll";

/** Lenis drives the page; GSAP's ticker drives Lenis, so scroll and animation share one clock. */
export function SmoothScroll() {
  const pathname = usePathname();
  const traversed = useRef(false);
  const first = useRef(true);

  useEffect(() => {
    if (prefersLessMotion()) return;
    const lenis = new Lenis({ lerp: 0.095, wheelMultiplier: 0.95, anchors: { offset: -90 }, stopInertiaOnNavigate: true });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  useEffect(() => {
    const onPop = () => { traversed.current = true; };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // New page: start at the top. Back and forward keep the browser's restored position.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const lenis = getLenis();
    lenis?.resize();
    const anchor = document.getElementById(window.location.hash.slice(1));
    if (!traversed.current && !anchor) lenis?.scrollTo(0, { immediate: true, force: true });
    traversed.current = false;
    const refresh = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => window.clearTimeout(refresh);
  }, [pathname]);

  return null;
}
