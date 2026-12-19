import type { PropsWithChildren } from "react";
import { View } from "@/editor/viewEnum";

/** Scripts and metadata take the whole workspace; every other tab shares the menu-above-canvas layout. */
export function editorViewHasCanvas(view: View): boolean {
  return view !== View.scripts && view !== View.metadata;
}

// Spacing is identical for every tab so switching tabs never moves the Konva/Three canvas.
export function EditorWorkspace({ children }: PropsWithChildren) {
  return <div className="flex min-h-0 w-full flex-1 flex-col gap-2 pt-2 md:pt-6">{children}</div>;
}

export function EditorCanvasFrame({ view, children }: PropsWithChildren<{ readonly view: View }>) {
  if (!editorViewHasCanvas(view)) return null;
  return (
    <section aria-label="Level canvas" className="relative min-h-0 w-full flex-1 overflow-hidden border-2 border-black">
      {children}
    </section>
  );
}
