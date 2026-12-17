"use client";

import { pieceEnquiry } from "@/controllers/enquiry.controller";
import { useTray, type TrayPiece } from "@/views/layout/Tray";
import { Magnetic } from "@/views/motion/Magnetic";

export function ProductActions({ piece }: { piece: TrayPiece }) {
  const { has, toggle, open } = useTray();
  const kept = has(piece.slug);
  return (
    <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-5">
      <Magnetic><a href={pieceEnquiry(piece.name)} target="_blank" rel="noopener noreferrer" className="btn btn-wine facet">{piece.price ? "Order on WhatsApp" : "Ask the price on WhatsApp"}</a></Magnetic>
      <button type="button" onClick={() => (kept ? open() : toggle(piece, document.querySelector<HTMLElement>("[data-product-photo] img")))} className="thread min-h-11">{kept ? "On your tray. Open it" : "Place on tray"}</button>
    </div>
  );
}
