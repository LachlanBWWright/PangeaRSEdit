import type { SplineData, SplineItem } from "@/python/structSpecs/LevelTypes";
import { describeMapEntry, type MapSelectionEntryPoints } from "../shared/mapEntryLabels";
import type { MapSelectionEntry } from "../shared/MapSelection";
import { SPLINE_KEY_BASE } from "./splineUtils";

function pluralItems(count: number): string {
  return count === 1 ? "1 item" : `${count} items`;
}

export function describeSpline(splineData: SplineData, splineIndex: number): string {
  const nubs: MapSelectionEntryPoints = splineData.SpNb?.[SPLINE_KEY_BASE + splineIndex]?.obj ?? [];
  const itemCount = splineData.SpIt?.[SPLINE_KEY_BASE + splineIndex]?.obj?.length ?? 0;
  return describeMapEntry(`Spline with ${pluralItems(itemCount)}`, nubs);
}

export function getSplineSelectionEntries(splineData: SplineData): MapSelectionEntry[] {
  const splines = splineData.Spln?.[1000]?.obj ?? [];
  return splines.map((_, index) => ({ index, label: describeSpline(splineData, index) }));
}

/** Spline items are identified by how far along the path they sit, which is what the game uses. */
export function describeSplinePlacement(item: Pick<SplineItem, "placement">): string {
  return `${Math.round(item.placement * 100)}% along`;
}

/** Item indexes in path order, so the picker reads from the start of the spline to the end. */
export function getSplineItemsInPathOrder(items: readonly SplineItem[]): number[] {
  return items
    .map((item, index) => ({ index, placement: item.placement }))
    .sort((a, b) => a.placement - b.placement || a.index - b.index)
    .map((entry) => entry.index);
}
