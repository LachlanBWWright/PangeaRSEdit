import type { FenceData } from "@/python/structSpecs/LevelTypes";
import type { GlobalsInterface } from "@/data/globals/globals";
import { getFenceName } from "@/data/fences/getFenceNames";
import { createReindexedRecord } from "../splines/editSplineMenuState";
import { describeMapEntry, tupleToMapPoint } from "../shared/mapEntryLabels";
import type { MapSelectionEntry } from "../shared/MapSelection";
import type { MapAxis } from "../shared/PointCoordinateFields";

export const FENCE_NUB_KEY_BASE = 1000;
/** Fences must keep at least this many nubs so they remain valid line segments. */
export const MIN_FENCE_NUBS = 2;
const NEW_NUB_OFFSET = 50;

export function getFenceSelectionEntries(fenceData: FenceData, globals: GlobalsInterface): MapSelectionEntry[] {
  const fences = fenceData.Fenc?.[1000]?.obj ?? [];
  return fences.map((fence, index) => {
    const nubs = fenceData.FnNb?.[FENCE_NUB_KEY_BASE + index]?.obj ?? [];
    return { index, label: describeMapEntry(getFenceName(globals, fence.fenceType), nubs.map(tupleToMapPoint)) };
  });
}

export function removeFenceAtIndex(draft: FenceData, fenceIdx: number): void {
  const fences = draft.Fenc?.[1000]?.obj;
  if (!fences || fenceIdx < 0 || fenceIdx >= fences.length) return;
  fences.splice(fenceIdx, 1);
  draft.FnNb = createReindexedRecord(draft.FnNb, fenceIdx, FENCE_NUB_KEY_BASE);
}

export function setFenceType(draft: FenceData, fenceIdx: number, fenceType: number): void {
  const fence = draft.Fenc?.[1000]?.obj?.[fenceIdx];
  if (fence) fence.fenceType = fenceType;
}

/** Fence nubs are stored as `[x, z]` tuples. */
export function setFenceNubCoordinate(draft: FenceData, fenceIdx: number, nubIdx: number, axis: MapAxis, value: number): void {
  const nub = draft.FnNb?.[FENCE_NUB_KEY_BASE + fenceIdx]?.obj?.[nubIdx];
  if (nub) nub[axis === "x" ? 0 : 1] = value;
}

export function appendFenceNub(draft: FenceData, fenceIdx: number): void {
  const fence = draft.Fenc?.[1000]?.obj?.[fenceIdx];
  const nubs = draft.FnNb?.[FENCE_NUB_KEY_BASE + fenceIdx]?.obj;
  const lastNub = nubs?.[nubs.length - 1];
  if (!fence || !nubs || !lastNub) return;
  nubs.push([lastNub[0] + NEW_NUB_OFFSET, lastNub[1] + NEW_NUB_OFFSET]);
  fence.numNubs = nubs.length;
}

export function removeFenceNub(draft: FenceData, fenceIdx: number, nubIdx: number): void {
  const fence = draft.Fenc?.[1000]?.obj?.[fenceIdx];
  const nubs = draft.FnNb?.[FENCE_NUB_KEY_BASE + fenceIdx]?.obj;
  if (!fence || !nubs || nubs.length <= MIN_FENCE_NUBS) return;
  nubs.splice(nubIdx, 1);
  fence.numNubs = nubs.length;
}
