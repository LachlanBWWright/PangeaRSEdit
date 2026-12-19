import { atom } from "jotai";

/** Currently selected spline item index, or undefined when nothing is selected. */
export const SelectedSplineItem = atom<number | undefined>(undefined);
/** Index of the currently-selected nub within the selected spline (null = none). */
export const SelectedSplineNub = atom<number | null>(null);

const selectedSplineBase = atom<number | undefined>(undefined);

/**
 * Currently selected spline index, or undefined when nothing is selected.
 * Item and nub indexes only mean something within one spline, so switching
 * splines clears them here rather than in a component effect, which would
 * also discard an item chosen in the same click.
 */
export const SelectedSpline = atom(
  (get) => get(selectedSplineBase),
  (get, set, next: number | undefined) => {
    if (get(selectedSplineBase) === next) return;
    set(selectedSplineBase, next);
    set(SelectedSplineItem, undefined);
    set(SelectedSplineNub, null);
  },
);
