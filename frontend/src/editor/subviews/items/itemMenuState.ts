import type {
  ParamDescription,
} from "@/data/items/itemParams";
import { canPlaceTerrainItem, getTerrainParameterDefinitions, setTerrainItemParameter, type ItemParameterContext } from "@/data/items/itemParameterDefinitions";
import { getItemParameterDefaults, type ItemParameterKey } from "@/data/items/itemParameterValues";
import { getItemTypes } from "@/data/items/getItemTypes";
import type { GlobalsInterface } from "@/data/globals/globals";
import type { ItemData } from "@/python/structSpecs/LevelTypes";

export function getAllItemValues(globals: GlobalsInterface): number[] {
  const result = getItemTypes(globals);
  return result.isOk()
    ? result.value
        .map((key) => Number.parseInt(key, 10))
        .filter((key) => !Number.isNaN(key))
    : [];
}

export function filterSafeItemValues(
  allItemValues: number[],
  filterToSafe: boolean,
  safeItemTypes: Set<number>,
): number[] {
  if (!filterToSafe || safeItemTypes.size === 0) {
    return allItemValues;
  }
  return allItemValues.filter((type) => safeItemTypes.has(type));
}

export function getSelectedItem(data: ItemData, index: number | undefined) {
  if (index === undefined) {
    return null;
  }
  return data.Itms?.[1000]?.obj?.[index] ?? null;
}

export function getSelectedItemParams(
  globals: GlobalsInterface,
  type: number | undefined,
  context?: ItemParameterContext,
) {
  return type === undefined ? undefined : getTerrainParameterDefinitions(globals.GAME_TYPE, type, context);
}

export function updateSelectedItemType(
  data: ItemData,
  selectedItem: number | undefined,
  type: number,
  globals: GlobalsInterface,
  context?: ItemParameterContext,
): void {
  if (selectedItem === undefined || !Object.hasOwn(globals.ITEM_TYPES, type) ||
      !canPlaceTerrainItem(globals.GAME_TYPE, type, context)) {
    return;
  }
  const item = data.Itms[1000]?.obj?.[selectedItem];
  if (item && item.type !== type) {
    Object.assign(item, getItemParameterDefaults(getTerrainParameterDefinitions(globals.GAME_TYPE, type, context)));
    item.type = type;
    item.flags = 0;
  }
}

export function updateSelectedItemPosition(
  data: ItemData,
  selectedItem: number | undefined,
  axis: "x" | "z",
  value: number,
): void {
  if (selectedItem === undefined) {
    return;
  }
  const item = data.Itms[1000]?.obj?.[selectedItem];
  if (item) {
    item[axis] = value;
  }
}

export function updateSelectedItemParam(
  data: ItemData,
  selectedItem: number | undefined,
  paramKey: ItemParameterKey,
  value: number,
  globals: GlobalsInterface,
  context?: ItemParameterContext,
): void {
  if (selectedItem === undefined) {
    return;
  }
  const item = data.Itms[1000]?.obj?.[selectedItem];
  if (item) {
    setTerrainItemParameter(globals.GAME_TYPE, item, paramKey, value, context);
  }
}

export function deleteSelectedItem(
  data: ItemData,
  selectedItem: number | undefined,
): void {
  if (selectedItem === undefined) {
    return;
  }
  data.Itms[1000].obj.splice(selectedItem, 1);
}

export function getParamLabel(index: number, param: ParamDescription | undefined): string {
  const fallback = `Parameter ${index}`;
  if (!param || param === "Unknown" || param === "Unused") return fallback;
  if (param.type === "Bit Flags") return `Flags for parameter ${index}`;
  return param.description || fallback;
}

export function getParamTooltip(param: ParamDescription): string {
  if (param === "Unknown" || param === "Unused") {
    return "";
  }
  if (typeof param === "string") {
    return param;
  }
  if (param.type === "Integer") {
    return `${param.description}\nExample: ${param.defaultCitation.code}`;
  }
  if (param.type === "TypeSelector") {
    return `${param.description}\n${Object.entries(param.options)
      .map(([value, label]) => `${value}: ${label}`)
      .join("\n")}`;
  }
  if (param.type === "Rotation") {
    return `${param.description}\nSteps: ${param.divisions}\nMultiplier: ${param.multiplier}`;
  }
  if (param.type === "Bit Flags" && Array.isArray(param.flags)) {
    return param.flags
      .map(
        (currentFlag) =>
          `${currentFlag.index}: ${currentFlag.description}` +
          (currentFlag.defaultCitation.code
            ? `\nExample: ${currentFlag.defaultCitation.code}`
            : ""),
      )
      .join("\n\n");
  }
  return "";
}
