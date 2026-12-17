/** Hand-off between the loader and the hero: the ruby drops only once the curtain is up. */
type Stage = "ready" | "open";
const done = new Set<Stage>();
const waiting: Record<Stage, Set<() => void>> = { ready: new Set(), open: new Set() };

export function signal(stage: Stage) {
  if (done.has(stage)) return;
  done.add(stage);
  waiting[stage].forEach((run) => run());
  waiting[stage].clear();
}

/** Runs now if the stage has passed. Returns an unsubscribe function. */
export function when(stage: Stage, run: () => void) {
  if (done.has(stage)) { run(); return () => {}; }
  waiting[stage].add(run);
  return () => { waiting[stage].delete(run); };
}

export const hasPassed = (stage: Stage) => done.has(stage);
