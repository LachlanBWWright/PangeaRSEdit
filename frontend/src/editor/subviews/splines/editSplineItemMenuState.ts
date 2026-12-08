import type { SplineData } from "@/python/structSpecs/LevelTypes";
import { SPLINE_KEY_BASE } from "@/editor/subviews/splines/splineUtils";
import type { GlobalsInterface } from "@/data/globals/globals";
import { getSplineParameterDefinitions } from "@/data/items/itemParameterDefinitions";
import { getItemParameterDefaults, setItemParameter, type ItemParameterKey } from "@/data/items/itemParameterValues";
import { hasItemLevelBinding } from "@/data/items/itemLevelBindings";

function getDefaultSplineItemType(globals: GlobalsInterface, levelNum: number | undefined) {
  const types = Object.keys(globals.SPLINE_ITEM_TYPES ?? {}).map(Number);
  return (levelNum === undefined ? undefined : types.find((type) =>
    hasItemLevelBinding(globals.GAME_TYPE, "splineItem", type, levelNum),
  )) ?? types[0];
}

export function initSplineItem(
  splineData: SplineData,
  selectedSpline: number | undefined,
  globals: GlobalsInterface,
  levelNum: number | undefined,
): number | null {
  if (selectedSpline === undefined) {
    return null;
  }

  const splineItems = splineData.SpIt[SPLINE_KEY_BASE + selectedSpline]?.obj;
  const type = getDefaultSplineItemType(globals, levelNum);
  if (!splineItems || type === undefined) {
    return null;
  }

  splineItems.push({
    placement: 0,
    type,
    ...getItemParameterDefaults(getSplineParameterDefinitions(globals.GAME_TYPE, type)),
    flags: 0,
  });

  const newItemIndex = splineItems.length - 1;
  const spline = splineData.Spln[1000]?.obj?.[selectedSpline];
  if (spline) {
    spline.numItems = splineItems.length;
  }

  return newItemIndex;
}

export function clampPlacement(value: string): number {
  const parsed = Number.parseFloat(value);
  if (Number.isNaN(parsed)) {
    return 0;
  }
  if (parsed < 0) {
    return 0;
  }
  if (parsed > 1) {
    return 1;
  }
  return parsed;
}

export function deleteSelectedSplineItem(
  splineData: SplineData,
  selectedSpline: number | undefined,
  selectedSplineItem: number | undefined,
): void {
  if (selectedSpline === undefined || selectedSplineItem === undefined) {
    return;
  }

  const splineItems = splineData.SpIt[SPLINE_KEY_BASE + selectedSpline]?.obj;
  if (!splineItems?.[selectedSplineItem]) {
    return;
  }

  splineItems.splice(selectedSplineItem, 1);
  const spline = splineData.Spln[1000]?.obj?.[selectedSpline];
  if (spline) spline.numItems = splineItems.length;
}

export function updateSplineItemParam(
  splineData: SplineData,
  selectedSpline: number | undefined,
  selectedSplineItem: number | undefined,
  key: ItemParameterKey,
  value: number,
  globals: GlobalsInterface,
): void {
  if (selectedSpline === undefined || selectedSplineItem === undefined) {
    return;
  }

  const splineItems = splineData.SpIt[SPLINE_KEY_BASE + selectedSpline]?.obj;
  const item = splineItems?.[selectedSplineItem];
  if (!item) {
    return;
  }

  setItemParameter(item, key, value, getSplineParameterDefinitions(globals.GAME_TYPE, item.type));
}

export function updateSplineItemPlacement(
  splineData: SplineData,
  selectedSpline: number | undefined,
  selectedSplineItem: number | undefined,
  value: number,
): void {
  if (selectedSpline === undefined || selectedSplineItem === undefined ||
      !Number.isFinite(value) || value < 0 || value > 1) {
    return;
  }

  const splineItems = splineData.SpIt[SPLINE_KEY_BASE + selectedSpline]?.obj;
  const item = splineItems?.[selectedSplineItem];
  if (!item) {
    return;
  }

  item.placement = value;
}

export function updateSplineItemType(
  splineData: SplineData,
  selectedSpline: number | undefined,
  selectedSplineItem: number | undefined,
  itemType: number,
  globals: GlobalsInterface,
): void {
  if (selectedSpline === undefined || selectedSplineItem === undefined ||
      !Object.hasOwn(globals.SPLINE_ITEM_TYPES ?? {}, itemType)) {
    return;
  }

  const splineItems = splineData.SpIt[SPLINE_KEY_BASE + selectedSpline]?.obj;
  const item = splineItems?.[selectedSplineItem];
  if (!item || item.type === itemType) {
    return;
  }

  Object.assign(item, getItemParameterDefaults(getSplineParameterDefinitions(globals.GAME_TYPE, itemType)));
  item.type = itemType;
  item.flags = 0;
}
