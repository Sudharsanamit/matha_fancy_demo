"use client";

import { useDeferredValue, useSyncExternalStore, ViewTransition } from "react";
import type { PieceCard } from "@/controllers/catalogue.controller";
import type { Category } from "@/models/category.model";
import { RevealText } from "@/views/motion/RevealText";
import { PieceCardView } from "./PieceCardView";

type Props = { pieces: PieceCard[]; families: Pick<Category, "id" | "name" | "tamil">[] };

// The chosen family lives in the URL hash, so a filtered view can be linked and shared.
const CHANGED = "mf:family";
const subscribe = (run: () => void) => {
  window.addEventListener("hashchange", run);
  window.addEventListener("popstate", run);
  window.addEventListener(CHANGED, run);
  return () => { window.removeEventListener("hashchange", run); window.removeEventListener("popstate", run); window.removeEventListener(CHANGED, run); };
};
const choose = (id: string) => {
  window.history.replaceState(window.history.state, "", id ? `#${id}` : window.location.pathname);
  window.dispatchEvent(new Event(CHANGED));
};

export function CollectionBrowser({ pieces, families }: Props) {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash.slice(1), () => "");
  const chosen = families.find((f) => f.id === hash)?.id ?? "";
  // Deferred, so React runs the change as a view transition and the cards slide to their new places.
  const family = useDeferredValue(chosen);
  const visible = family ? pieces.filter((p) => p.category === family) : pieces;
  const current = families.find((f) => f.id === family);

  return (
    <section data-tone="light" className="gutter min-h-svh bg-porcelain pb-28 pt-32 text-ink lap:pb-40 lap:pt-44">
      <RevealText as="h1" className="text-title">The collection</RevealText>
      <div role="group" aria-label="Filter by family" className="-mx-5 mt-10 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] lap:mx-0 lap:flex-wrap lap:px-0">
        {[{ id: "", name: "All" }, ...families].map(({ id, name }) => (
          <button key={id || "all"} type="button" aria-pressed={chosen === id} onClick={() => choose(id)} className={`facet min-h-11 shrink-0 px-6 font-medium transition-colors duration-300 [--cut:0.55rem] ${chosen === id ? "bg-ink text-porcelain" : "bg-ink/8 hover:bg-ink/15"}`}>{name}</button>
        ))}
      </div>
      <p aria-live="polite" className="mt-8 text-ink/80">
        {current ? <><span lang="ta" className="font-tamil">{current.tamil}</span>, {visible.length} {visible.length === 1 ? "piece" : "pieces"}</> : <>{visible.length} pieces</>}
      </p>
      <ul className="mt-8 grid gap-x-6 gap-y-14 sm:grid-cols-2 lap:grid-cols-3 lap:gap-x-10 lap:gap-y-20">
        {visible.map((piece, i) => (
          <ViewTransition key={piece.slug} default="none" update="piece" enter="piece" exit="piece">
            <li><PieceCardView piece={piece} eager={i < 3} sizes="(min-width: 900px) 30vw, (min-width: 640px) 45vw, 92vw" /></li>
          </ViewTransition>
        ))}
      </ul>
    </section>
  );
}
