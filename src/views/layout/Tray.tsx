"use client";

import Image from "next/image";
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useSyncExternalStore, type ReactNode } from "react";
import { trayEnquiry } from "@/controllers/enquiry.controller";
import { formatPrice } from "@/lib/format";
import { gsap, prefersLessMotion } from "@/lib/gsap";
import { lockScroll, unlockScroll } from "@/lib/scroll";

/** The jeweller's tray: pieces a visitor sets aside, then sends to the shop in one WhatsApp message. */
export type TrayPiece = { slug: string; name: string; price: number | null; image: string };

const KEY = "matha-tray";
const EMPTY: TrayPiece[] = [];
const listeners = new Set<() => void>();
let cache: { raw: string | null; pieces: TrayPiece[] } = { raw: null, pieces: EMPTY };

function read(): TrayPiece[] {
  let raw: string | null = null;
  try { raw = localStorage.getItem(KEY); } catch { return cache.pieces; }
  if (raw !== cache.raw) {
    let pieces = EMPTY;
    try { pieces = raw ? JSON.parse(raw) : EMPTY; } catch { /* unreadable list: start again */ }
    cache = { raw, pieces };
  }
  return cache.pieces;
}
function write(pieces: TrayPiece[]) {
  const raw = JSON.stringify(pieces);
  try { localStorage.setItem(KEY, raw); cache = { raw, pieces }; } catch { cache = { ...cache, pieces }; }
  listeners.forEach((run) => run());
}
function subscribe(run: () => void) {
  listeners.add(run);
  window.addEventListener("storage", run);
  return () => { listeners.delete(run); window.removeEventListener("storage", run); };
}

type TrayApi = { pieces: TrayPiece[]; open: () => void; has: (slug: string) => boolean; toggle: (piece: TrayPiece, from?: HTMLElement | null) => void };
const TrayContext = createContext<TrayApi | null>(null);

export function useTray() {
  const api = useContext(TrayContext);
  if (!api) throw new Error("useTray needs TrayProvider");
  return api;
}

/** Sends a copy of the photo across the screen into the tray icon. */
function fly(from: HTMLElement) {
  const target = document.querySelector("[data-tray-icon]");
  if (!target || prefersLessMotion()) return;
  const a = from.getBoundingClientRect(), b = target.getBoundingClientRect();
  const ghost = from.cloneNode(true) as HTMLElement;
  Object.assign(ghost.style, { position: "fixed", inset: "auto", left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`, zIndex: "80", pointerEvents: "none", objectFit: "cover", margin: "0" });
  ghost.setAttribute("aria-hidden", "true");
  document.body.append(ghost);
  gsap.timeline({ onComplete: () => ghost.remove() })
    .to(ghost, { x: b.left + b.width / 2 - a.left - a.width / 2, duration: 0.85, ease: "power2.in" }, 0)
    .to(ghost, { y: b.top + b.height / 2 - a.top - a.height / 2, duration: 0.85, ease: "power3.out" }, 0)
    .to(ghost, { scale: 24 / a.width, rotation: 14, borderRadius: "50%", duration: 0.85, ease: "power2.inOut" }, 0)
    .to(ghost, { opacity: 0, duration: 0.15 }, 0.75)
    .fromTo(target, { scale: 1 }, { scale: 1.35, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out" }, 0.8);
}

export function TrayProvider({ children }: { children: ReactNode }) {
  const pieces = useSyncExternalStore(subscribe, read, () => EMPTY);
  const dialog = useRef<HTMLDialogElement>(null);

  const open = useCallback(() => { dialog.current?.showModal(); lockScroll(); }, []);
  const close = useCallback(() => dialog.current?.close(), []);
  const toggle = useCallback((piece: TrayPiece, from?: HTMLElement | null) => {
    const current = read();
    if (current.some((p) => p.slug === piece.slug)) return write(current.filter((p) => p.slug !== piece.slug));
    if (from) fly(from);
    write([...current, piece]);
  }, []);

  useEffect(() => () => unlockScroll(), []);
  const api = useMemo<TrayApi>(() => ({ pieces, open, has: (slug) => pieces.some((p) => p.slug === slug), toggle }), [pieces, open, toggle]);

  return (
    <TrayContext.Provider value={api}>
      {children}
      <dialog ref={dialog} aria-labelledby="tray-title" onClose={unlockScroll} onClick={(e) => e.target === e.currentTarget && close()} className="tray bg-wine text-porcelain" data-lenis-prevent>
        <div className="flex h-full flex-col p-7 lap:p-10">
          <div className="flex items-baseline justify-between gap-6">
            <h2 id="tray-title" className="text-4xl">Your tray</h2>
            <button type="button" onClick={close} className="thread">Close</button>
          </div>
          {pieces.length === 0 ? (
            <div className="my-auto">
              <p className="max-w-[30ch] text-lede">Set pieces aside while you look. Then send the whole tray to the shop in one message.</p>
              <Link href="/collections" onClick={close} className="btn btn-gold facet mt-8">See the collection</Link>
            </div>
          ) : (
            <>
              <ul className="-mr-3 mt-8 flex-1 space-y-5 overflow-y-auto pr-3">
                {pieces.map((piece) => (
                  <li key={piece.slug} className="flex items-center gap-5">
                    <Link href={`/jewellery/${piece.slug}`} onClick={close} className="relative h-24 w-20 shrink-0 overflow-hidden">
                      <Image src={piece.image} alt="" fill sizes="80px" className="object-cover" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-xl leading-tight">{piece.name}</p>
                      <p className="field-label mt-1">{piece.price ? formatPrice(piece.price) : "Price on request"}</p>
                    </div>
                    <button type="button" onClick={() => toggle(piece)} aria-label={`Remove ${piece.name}`} className="thread text-[0.9375rem]">Remove</button>
                  </li>
                ))}
              </ul>
              <a href={trayEnquiry(pieces.map((p) => p.name))} target="_blank" rel="noopener noreferrer" className="btn btn-gold facet mt-8 w-full">Send tray on WhatsApp</a>
            </>
          )}
        </div>
      </dialog>
    </TrayContext.Provider>
  );
}

export function TrayButton() {
  const { pieces, open } = useTray();
  return (
    <button type="button" onClick={open} aria-label={`Open your tray, ${pieces.length} ${pieces.length === 1 ? "piece" : "pieces"}`} className="flex min-h-11 items-center gap-2 text-[0.9375rem] font-medium sm:text-base">
      <span className="hidden sm:inline">Tray</span>
      <span data-tray-icon className="grid size-8 place-items-center bg-rose text-[0.875rem] font-semibold tabular-nums text-night facet [--cut:0.45rem]">{pieces.length}</span>
    </button>
  );
}
