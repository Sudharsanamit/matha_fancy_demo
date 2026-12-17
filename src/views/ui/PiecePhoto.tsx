import Image from "next/image";
import { ViewTransition } from "react";
import type { PieceCard } from "@/controllers/catalogue.controller";

/** A product photograph that can travel to its own page. `travels` must be unique per page. */
export function PiecePhoto({ piece, sizes, travels = true, eager = false, className = "" }: { piece: Pick<PieceCard, "slug" | "name" | "image" | "tone">; sizes: string; travels?: boolean; eager?: boolean; className?: string }) {
  const photo = <Image src={piece.image} alt={piece.name} width={1600} height={2001} quality={82} sizes={sizes} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} style={{ backgroundColor: piece.tone }} className={`size-full object-cover ${className}`} />;
  return travels ? <ViewTransition name={`photo-${piece.slug}`} share="morph" default="none">{photo}</ViewTransition> : photo;
}
