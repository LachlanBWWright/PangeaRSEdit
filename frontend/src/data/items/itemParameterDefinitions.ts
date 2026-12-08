import { Game } from "@/data/globals/globals";
import { TerrainItemTypeParams, getOttoItemParamForLevel } from "./ottoItemType";
import { bugdomItemTypeParams, getBugdomItemParamForLevel, ItemType as BugdomItemType } from "./bugdomItemType";
import { bugdom2ItemTypeParams, getBugdom2ItemParamForLevel } from "./bugdom2ItemType";
import { nanosaurItemTypeParams } from "./nanosaurItemType";
import { getNanosaur2ItemParamForLevel, nanosaur2ItemTypeParams, ItemType as Nanosaur2ItemType } from "./nanosaur2ItemType";
import { croMagItemTypeParams, getCroMagItemParamForLevel } from "./croMagItemType";
import { billyFrontierItemTypeParams, getBillyFrontierItemParamForLevel } from "./billyFrontierItemType";
import { getMightyMikeItemParamsForScene } from "./mightyMikeItemParams";
import { SplineItemTypeParams } from "@/data/splines/ottoSplineItemType";
import { bugdomSplineItemTypeParams } from "@/data/splines/bugdomSplineItemType";
import { bugdom2SplineItemTypeParams } from "@/data/splines/bugdom2SplineItemType";
import { nanosaur2SplineItemTypeParams } from "@/data/splines/nanosaur2SplineItemType";
import { croMagSplineItemTypeParams } from "@/data/splines/croMagSplineItemType";
import { billyFrontierSplineItemTypeParams } from "@/data/splines/billyFrontierSplineItemType";
import { defineItemParams, normalizeParamDescription, type ItemParams, type ParamDescriptionSource } from "./itemParams";
import { getItemParameterDefaults, hasDifferentItemParameterDomain, isEditableItemParameter, isItemParameterValueAllowed, itemParameterKeys, type ItemParameterKey, type ItemParameterValues } from "./itemParameterValues";

const terrainDefinitions: Partial<Record<Game, Partial<Record<number, ItemParams>>>> = {
  [Game.OTTO_MATIC]: TerrainItemTypeParams,
  [Game.BUGDOM]: bugdomItemTypeParams,
  [Game.BUGDOM_2]: bugdom2ItemTypeParams,
  [Game.NANOSAUR]: nanosaurItemTypeParams,
  [Game.NANOSAUR_2]: nanosaur2ItemTypeParams,
  [Game.CRO_MAG]: croMagItemTypeParams,
  [Game.BILLY_FRONTIER]: billyFrontierItemTypeParams,
};

const splineDefinitions: Partial<Record<Game, Partial<Record<number, ItemParams>>>> = {
  [Game.OTTO_MATIC]: defineItemParams("ottomatic", SplineItemTypeParams),
  [Game.BUGDOM]: defineItemParams("bugdom", bugdomSplineItemTypeParams),
  [Game.BUGDOM_2]: defineItemParams("bugdom2", bugdom2SplineItemTypeParams),
  [Game.NANOSAUR_2]: defineItemParams("nanosaur2", nanosaur2SplineItemTypeParams),
  [Game.CRO_MAG]: defineItemParams("cromag", croMagSplineItemTypeParams),
  [Game.BILLY_FRONTIER]: defineItemParams("billyfrontier", billyFrontierSplineItemTypeParams),
};

export interface ItemParameterContext {
  levelNum?: number;
  scene?: string;
  values?: ItemParameterValues;
}

type ContextualParameterResolver = (
  type: number,
  key: ItemParameterKey,
  levelNum: number | undefined,
  values?: ItemParameterValues,
) => ParamDescriptionSource | undefined;

const contextualDefinitions: Partial<Record<Game, {
  source: Parameters<typeof normalizeParamDescription>[0];
  resolve: ContextualParameterResolver;
}>> = {
  [Game.BILLY_FRONTIER]: { source: "billyfrontier", resolve: getBillyFrontierItemParamForLevel },
  [Game.BUGDOM]: { source: "bugdom", resolve: getBugdomItemParamForLevel },
  [Game.BUGDOM_2]: { source: "bugdom2", resolve: getBugdom2ItemParamForLevel },
  [Game.CRO_MAG]: {
    source: "cromag",
    resolve: (type, key, levelNum) => getCroMagItemParamForLevel(type, key, levelNum === undefined ? undefined : levelNum - 1),
  },
  [Game.NANOSAUR_2]: { source: "nanosaur2", resolve: getNanosaur2ItemParamForLevel },
  [Game.OTTO_MATIC]: { source: "ottomatic", resolve: getOttoItemParamForLevel },
};

export function getTerrainParameterDefinitions(game: Game, type: number, context?: ItemParameterContext): ItemParams | undefined {
  if (game === Game.MIGHTY_MIKE) return getMightyMikeItemParamsForScene(type, context?.scene);
  const params = terrainDefinitions[game]?.[type];
  const contextual = contextualDefinitions[game];
  if (!params || !contextual) return params;

  const getParam = (key: ItemParameterKey) => {
    const source = contextual.resolve(type, key, context?.levelNum, context?.values);
    return source === undefined ? params[key] : normalizeParamDescription(contextual.source, source);
  };
  return { ...params, p0: getParam("p0"), p1: getParam("p1"), p2: getParam("p2"), p3: getParam("p3") };
}

export function getSplineParameterDefinitions(game: Game, type: number): ItemParams | undefined {
  return splineDefinitions[game]?.[type];
}

export function canPlaceTerrainItem(game: Game, type: number, context?: ItemParameterContext): boolean {
  // The native handlers for these item types abort on unsupported levels.
  if (context?.levelNum === undefined) return true;
  if (game === Game.BUGDOM && (type === BugdomItemType.Rock || type === BugdomItemType.Firecracker)) {
    return getBugdomItemParamForLevel(type, "p0", context.levelNum) !== undefined;
  }
  if (game === Game.NANOSAUR_2 && type === Nanosaur2ItemType.Rock) {
    return getNanosaur2ItemParamForLevel(type, "p0", context.levelNum) !== "Unused";
  }
  return true;
}

export function setTerrainItemParameter(
  game: Game,
  item: ItemParameterValues & { type: number },
  key: ItemParameterKey,
  value: number,
  context?: ItemParameterContext,
): void {
  const current = getTerrainParameterDefinitions(game, item.type, { ...context, values: item });
  if (!isItemParameterValueAllowed(current?.[key], value, item[key]) || value === item[key]) return;

  const values = { ...item, [key]: value };
  const next = getTerrainParameterDefinitions(game, item.type, { ...context, values });
  if (!isItemParameterValueAllowed(next?.[key], value, item[key])) return;

  for (const otherKey of itemParameterKeys) {
    if (otherKey === key) continue;
    const nextParam = next?.[otherKey];
    const currentParam = current?.[otherKey];
    const stored = item[otherKey];
    if (!isEditableItemParameter(nextParam) || isItemParameterValueAllowed(nextParam, stored, stored)) continue;
    // Changing modes can give a stored byte a new meaning and a narrower range.
    if (hasDifferentItemParameterDomain(currentParam, nextParam)) {
      values[otherKey] = getItemParameterDefaults(next)[otherKey];
    }
  }
  Object.assign(item, values);
}
