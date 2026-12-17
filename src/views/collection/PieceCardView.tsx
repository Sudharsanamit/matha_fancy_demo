"use client";

import Link from "next/link";
import { useRef } from "react";
import type { PieceCard } from "@/controllers/catalogue.controller";
import { gsap, media, useGSAP } from "@/lib/gsap";
import { useTray } from "@/views/layout/Tray";
import { PiecePhoto } from "@/views/ui/PiecePhoto";
import { Price } from "@/views/ui/Price";

/** A card that tips toward the cursor and catches light, as if held up to a window. */
export function PieceCardView({ piece, sizes, eager }: { piece: PieceCard; sizes: string; eager?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const { has, toggle } = useTray();
  const kept = has(piece.slug);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(media.pointer, () => {
      const card = root.current!.querySelector<HTMLElement>("[data-tilt]")!, shine = card.querySelector<HTMLElement>("[data-shine]")!;
      gsap.set(card, { transformPerspective: 900 });
      const rx = gsap.quickTo(card, "rotationX", { duration: 0.7, ease: "power3" }), ry = gsap.quickTo(card, "rotationY", { duration: 0.7, ease: "power3" });
      const move = (e: PointerEvent) => {
        const box = root.current!.getBoundingClientRect();
        const px = (e.clientX - box.left) / box.width, py = Math.min(1, (e.clientY - box.top) / card.offsetHeight);
        rx((0.5 - py) * 9); ry((px - 0.5) * 11);
        shine.style.background = `radial-gradient(circle at ${px * 100}% ${py * 100}%, rgb(255 248 230 / 0.5), transparent 45%)`;
        shine.style.opacity = "1";
      };
      const leave = () => { rx(0); ry(0); shine.style.opacity = "0"; };
      const el = root.current!;
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <article ref={root} className="group relative">
      <Link href={`/jewellery/${piece.slug}`} data-cursor="View" className="block">
        <div data-tilt className="relative aspect-[4/5] overflow-hidden bg-blush">
          <PiecePhoto piece={piece} sizes={sizes} eager={eager} className="transition-transform duration-[1.2s] ease-silk group-hover:scale-105" />
          <span data-shine aria-hidden className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-500" />
        </div>
        <div className="mt-5 flex items-baseline justify-between gap-4 pr-14">
          <h2 className="text-2xl lap:text-[1.75rem]">{piece.name}</h2>
        </div>
        <p className="mt-1 text-ink/80">{piece.finish}, <Price value={piece.price} /></p>
      </Link>
      <button
        type="button"
        aria-pressed={kept}
        aria-label={kept ? `Take ${piece.name} off your tray` : `Place ${piece.name} on your tray`}
        onClick={() => toggle(piece, root.current?.querySelector("img"))}
        className={`facet absolute bottom-1 right-0 grid size-11 place-items-center transition-colors duration-300 [--cut:0.6rem] ${kept ? "bg-rose text-night" : "bg-ink/10 hover:bg-ink hover:text-porcelain"}`}
      >
        <svg viewBox="0 0 16 16" aria-hidden className={`size-4 transition-transform duration-500 ease-silk ${kept ? "rotate-45" : ""}`}><path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="1.5" /></svg>
      </button>
    </article>
  );
}
