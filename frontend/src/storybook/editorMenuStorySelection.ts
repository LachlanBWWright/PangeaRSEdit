import type { createStore } from "jotai";
import { ClickToAddItem, SelectedItem } from "@/data/items/itemAtoms";
import { SelectedFence, SelectedFenceNub } from "@/data/fences/fenceAtoms";
import { SelectedWaterBody, SelectedWaterNub } from "@/data/water/waterAtoms";
import { SelectedSpline, SelectedSplineNub } from "@/data/splines/splineAtoms";
import { SelectedTile } from "@/data/supertiles/supertileAtoms";
import { PendingCreation, type PendingCreationState } from "@/data/creation/pendingCreationAtom";
import type { AtomicLevelData } from "@/data/utils/levelDataUtils";

type StoryStore = ReturnType<typeof createStore>;

/**
 * Editor selection state a story starts in, mirroring what a user produces by
 * clicking on the level canvas. Spline items are intentionally absent: the
 * spline menu clears the item selection when it mounts, so stories reach that
 * state through the menu's own item picker.
 */
export type EditorMenuSelection =
  | { readonly kind: "none" }
  | { readonly kind: "item"; readonly index: number }
  | { readonly kind: "placingItem"; readonly itemType: number }
  | { readonly kind: "fence"; readonly index: number; readonly nub?: number }
  | { readonly kind: "water"; readonly index: number; readonly nub?: number }
  | { readonly kind: "spline"; readonly index: number; readonly nub?: number }
  | { readonly kind: "tile"; readonly index: number }
  | { readonly kind: "creating"; readonly creation: PendingCreationState };

export type EditorMenuDataKind = "items" | "fences" | "water" | "splines";

function applyDefaultSelection(store: StoryStore, level: AtomicLevelData): void {
  if ((level.itemData?.Itms[1000]?.obj.length ?? 0) > 0) store.set(SelectedItem, 0);
}

export function applyEditorMenuSelection(
  store: StoryStore,
  level: AtomicLevelData,
  selection: EditorMenuSelection | undefined,
): void {
  if (selection === undefined) {
    applyDefaultSelection(store, level);
    return;
  }
  switch (selection.kind) {
    case "none":
      return;
    case "item":
      store.set(SelectedItem, selection.index);
      return;
    case "placingItem":
      store.set(ClickToAddItem, selection.itemType);
      return;
    case "fence":
      store.set(SelectedFence, selection.index);
      store.set(SelectedFenceNub, selection.nub ?? null);
      return;
    case "water":
      store.set(SelectedWaterBody, selection.index);
      store.set(SelectedWaterNub, selection.nub ?? null);
      return;
    case "spline":
      store.set(SelectedSpline, selection.index);
      store.set(SelectedSplineNub, selection.nub ?? null);
      return;
    case "tile":
      store.set(SelectedTile, selection.index);
      return;
    case "creating":
      store.set(PendingCreation, selection.creation);
      return;
  }
}
