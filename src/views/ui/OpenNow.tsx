"use client";

import { useSyncExternalStore } from "react";
import { openingState } from "@/controllers/shop.controller";
import { shop } from "@/models/shop.model";

const subscribe = (run: () => void) => { const id = window.setInterval(run, 30_000); return () => window.clearInterval(id); };
const now = () => { const { open, label } = openingState(new Date()); return `${open ? 1 : 0}${label}`; };

/** Live opening state. Until the browser answers, the plain hours are shown. */
export function OpenNow() {
  const state = useSyncExternalStore(subscribe, now, () => "");
  if (!state) return <span>{shop.hours.days}, {shop.hours.label}</span>;
  const open = state[0] === "1";
  return (
    <span className="inline-flex items-center gap-3">
      <span aria-hidden className={`size-2.5 rotate-45 ${open ? "bg-gild" : "bg-rose"}`} />
      {state.slice(1)}
    </span>
  );
}
