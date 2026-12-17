import { ViewTransition, type ReactNode } from "react";

/** Every route's content goes through this, so pages share one entrance and exit. */
export function Page({ children }: { children: ReactNode }) {
  return <ViewTransition enter="page" exit="page" default="none"><div>{children}</div></ViewTransition>;
}
