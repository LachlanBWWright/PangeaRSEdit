import type { SplineData, SplineNub } from "@/python/structSpecs/LevelTypes";
import { detectSplineType, SplineType } from "@/data/splines/splineTypeDetection";
import { getPoints } from "../../../utils/spline";
import type { MapAxis } from "../shared/PointCoordinateFields";
import { getSplinePointGenerationInput, SPLINE_KEY_BASE } from "./splineUtils";

export type SplineEnd = "front" | "back";

/** Splines need this many nubs before an individual point may be removed. */
export const MIN_SPLINE_NUBS_FOR_POINT_REMOVAL = 4;
const MIN_SPLINE_NUBS_FOR_END_REMOVAL = 3;
const FRONT_NUB_OFFSET = 30;
const BACK_NUB_OFFSET = 100;

function getNubs(draft: SplineData, splineIdx: number): SplineNub[] | undefined {
  return draft.SpNb?.[SPLINE_KEY_BASE + splineIdx]?.obj;
}

/** Rebuilds the sampled path and header counts after any nub edit. */
export function regenerateSplinePoints(draft: SplineData, splineIdx: number): void {
  const nubs = getNubs(draft, splineIdx);
  if (!nubs) return;
  const { isCircular, workingNubs } = getSplinePointGenerationInput(nubs);
  const [onlyNub] = workingNubs;
  const points = workingNubs.length === 1 && onlyNub ? [{ x: onlyNub.x, z: onlyNub.z }] : getPoints(workingNubs, isCircular);
  draft.SpPt[SPLINE_KEY_BASE + splineIdx] = { obj: points };
  const spline = draft.Spln?.[1000]?.obj?.[splineIdx];
  if (!spline) return;
  spline.numNubs = nubs.length;
  spline.numPoints = points.length;
}

/** Circular splines repeat their first nub at the end, so edits skip that closing duplicate. */
function getEndIndex(nubs: readonly SplineNub[], end: SplineEnd, forInsert: boolean): number {
  const isCircular = detectSplineType([...nubs]) === SplineType.CIRCULAR;
  if (end === "front") return isCircular ? 1 : 0;
  if (forInsert) return isCircular ? Math.max(1, nubs.length - 1) : nubs.length;
  return isCircular ? Math.max(1, nubs.length - 2) : nubs.length - 1;
}

export function insertSplineEndNub(draft: SplineData, splineIdx: number, end: SplineEnd): void {
  const nubs = getNubs(draft, splineIdx);
  if (!nubs) return;
  const insertIndex = getEndIndex(nubs, end, true);
  const anchor = end === "front" ? nubs[insertIndex] ?? nubs[0] : nubs[nubs.length - 1];
  if (!anchor) return;
  const offset = end === "front" ? FRONT_NUB_OFFSET : BACK_NUB_OFFSET;
  nubs.splice(insertIndex, 0, { x: anchor.x + offset, z: anchor.z + offset });
  regenerateSplinePoints(draft, splineIdx);
}

export function removeSplineEndNub(draft: SplineData, splineIdx: number, end: SplineEnd): void {
  const nubs = getNubs(draft, splineIdx);
  if (!nubs || nubs.length < MIN_SPLINE_NUBS_FOR_END_REMOVAL) return;
  nubs.splice(getEndIndex(nubs, end, false), 1);
  regenerateSplinePoints(draft, splineIdx);
}

export function removeSplineNub(draft: SplineData, splineIdx: number, nubIdx: number): void {
  const nubs = getNubs(draft, splineIdx);
  if (!nubs || nubs.length < MIN_SPLINE_NUBS_FOR_POINT_REMOVAL) return;
  nubs.splice(nubIdx, 1);
  regenerateSplinePoints(draft, splineIdx);
}

export function setSplineNubCoordinate(draft: SplineData, splineIdx: number, nubIdx: number, axis: MapAxis, value: number): void {
  const nub = getNubs(draft, splineIdx)?.[nubIdx];
  if (!nub) return;
  nub[axis] = value;
  regenerateSplinePoints(draft, splineIdx);
}
