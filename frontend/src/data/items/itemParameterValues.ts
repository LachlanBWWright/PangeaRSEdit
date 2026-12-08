import type { ItemParams, ParamDescription } from "./itemParams";

export type ItemParameterKey = "p0" | "p1" | "p2" | "p3";
export type ItemParameterValues = Record<ItemParameterKey, number>;
export const itemParameterKeys: readonly ItemParameterKey[] = ["p0", "p1", "p2", "p3"];

const maxByte = 255;

export function isEditableItemParameter(param: ParamDescription | undefined) {
  return param !== undefined && param !== "Unused" && param !== "Unknown";
}

export function getIntegerParameterBounds(param: Extract<ParamDescription, { type: "Integer" }>) {
  return { min: param.min ?? 0, max: param.max ?? maxByte };
}

function getFlagMask(param: Extract<ParamDescription, { type: "Bit Flags" }>) {
  return param.flags.reduce((mask, flag) => mask | (1 << flag.index), 0);
}

export function isItemParameterValueAllowed(
  param: ParamDescription | undefined,
  value: number,
  previous = 0,
): boolean {
  if (!Number.isInteger(value) || value < 0 || value > maxByte || !isEditableItemParameter(param)) return false;
  switch (param.type) {
    case "Integer": {
      const { min, max } = getIntegerParameterBounds(param);
      return value >= min && value <= max;
    }
    case "TypeSelector":
      return Object.hasOwn(param.options, value);
    case "Rotation":
      return value < param.divisions;
    case "Bit Flags":
      // Keep unknown bits from imported data, but only let the editor change named bits.
      return ((previous ^ value) & ~getFlagMask(param)) === 0 &&
        !param.flags.some(({ index, canEnable }) => canEnable === false && (value & ~previous & (1 << index)) !== 0);
  }
}

export function hasDifferentItemParameterDomain(
  before: ParamDescription | undefined,
  after: ParamDescription | undefined,
): boolean {
  for (let value = 0; value <= maxByte; value++) {
    if (isItemParameterValueAllowed(before, value) !== isItemParameterValueAllowed(after, value)) return true;
  }
  return false;
}

function getDefaultParameterValue(param: ParamDescription | undefined): number {
  if (!isEditableItemParameter(param)) return 0;
  if (param.type !== "Bit Flags" &&
      param.defaultValue !== undefined && isItemParameterValueAllowed(param, param.defaultValue)) {
    return param.defaultValue;
  }
  if (isItemParameterValueAllowed(param, 0)) return 0;
  if (param.type === "Integer") return getIntegerParameterBounds(param).min;
  if (param.type === "TypeSelector") {
    return Object.keys(param.options).map(Number).find((value) => isItemParameterValueAllowed(param, value)) ?? 0;
  }
  return 0;
}

export function getItemParameterDefaults(params?: ItemParams): ItemParameterValues {
  return {
    p0: getDefaultParameterValue(params?.p0),
    p1: getDefaultParameterValue(params?.p1),
    p2: getDefaultParameterValue(params?.p2),
    p3: getDefaultParameterValue(params?.p3),
  };
}

export function setItemParameter(
  item: ItemParameterValues,
  key: ItemParameterKey,
  value: number,
  params: ItemParams | undefined,
) {
  if (isItemParameterValueAllowed(params?.[key], value, item[key])) item[key] = value;
}
