import { describe, expect, it } from "vitest";
import {
  BillyFrontierGlobals, Bugdom2Globals, BugdomGlobals, CroMagGlobals, Game,
  MightyMikeGlobals, Nanosaur2Globals, NanosaurGlobals, OttoGlobals,
} from "@/data/globals/globals";
import { getSplineParameterDefinitions, getTerrainParameterDefinitions, setTerrainItemParameter } from "./itemParameterDefinitions";
import { defineItemParams, type ItemParams, type ItemParamsSource } from "./itemParams";
import { getItemParameterDefaults, isEditableItemParameter, isItemParameterValueAllowed, setItemParameter } from "./itemParameterValues";
import { getEditableItemStateFlags } from "@/editor/subviews/items/ItemStateFlags";
import { addPlacedItem } from "@/editor/canvas/konvaViewState";
import { updateSelectedItemType } from "@/editor/subviews/items/itemMenuState";
import { updateSplineItemParam } from "@/editor/subviews/splines/editSplineItemMenuState";
import { SplineItemType as Bugdom2SplineItem } from "@/data/splines/bugdom2SplineItemType";
import type { ItemData, SplineData } from "@/python/structSpecs/LevelTypes";
import { ItemType as BugdomItem } from "./bugdomItemType";
import { ItemType as Nanosaur2Item } from "./nanosaur2ItemType";
import { ItemType as CroMagItem } from "./croMagItemType";
import { ItemType as BillyItem } from "./billyFrontierItemType";
import { ItemType as OttoItem } from "./ottoItemType";
import { BillyFrontierLevelType, BugdomLevelType, CroMagLevelType, Nanosaur2LevelType, OttoLevelType } from "@/editor/utils/levelType";

const parameterKeys: readonly ["p0", "p1", "p2", "p3"] = ["p0", "p1", "p2", "p3"];
const source = { code: "example", fileName: "example.c", lineNumber: 1 };
const fixture: ItemParamsSource = {
  flags: "Unused",
  p0: { type: "Integer", description: "Delay", min: 10, max: 100, codeSample: source },
  p1: { type: "TypeSelector", description: "Type", options: { 2: "A", 4: "B" }, defaultValue: 4, codeSample: source },
  p2: { type: "Bit Flags", flags: [{ index: 1, description: "Active", codeSample: source }] },
  p3: "Unused",
};
const testSchema = defineItemParams("ottomatic", { 0: fixture })[0];

function verifyDefaults(params: ItemParams | undefined) {
  const defaults = getItemParameterDefaults(params);
  for (const key of parameterKeys) {
    const description = params?.[key];
    if (isEditableItemParameter(description)) {
      expect(isItemParameterValueAllowed(description, defaults[key])).toBe(true);
    } else {
      expect(defaults[key]).toBe(0);
    }
  }
}

describe("native item editor parameter domains", () => {
  it("commits only legal integers and enum options", () => {
    const item = getItemParameterDefaults(testSchema);
    expect(item).toEqual({ p0: 10, p1: 4, p2: 0, p3: 0 });
    for (const value of [0, -1, 101, 10.5, 256, Infinity, NaN]) {
      setItemParameter(item, "p0", value, testSchema);
    }
    setItemParameter(item, "p1", 3, testSchema);
    setItemParameter(item, "p3", 1, testSchema);
    expect(item).toEqual({ p0: 10, p1: 4, p2: 0, p3: 0 });
    setItemParameter(item, "p0", 100, testSchema);
    setItemParameter(item, "p1", 2, testSchema);
    expect(item).toEqual({ p0: 100, p1: 2, p2: 0, p3: 0 });
  });

  it("allows changing named parameter bits while preserving legacy bits", () => {
    const item = { p0: 10, p1: 4, p2: 128, p3: 11 };
    setItemParameter(item, "p2", 130, testSchema);
    expect(item.p2).toBe(130);
    setItemParameter(item, "p2", 2, testSchema);
    setItemParameter(item, "p3", 0, testSchema);
    expect(item.p2).toBe(130);
    expect(item.p3).toBe(11);
  });

  it("uses native saved-state masks with aliases and reserves the in-use bit", () => {
    const flags = "ITEM_FLAGS_USER1: Open | ITEM_FLAGS_USER2: Activated | ITEM_FLAGS_USER3: Complete";
    expect(getEditableItemStateFlags(Game.BUGDOM_2, flags).map(({ mask }) => mask)).toEqual([2, 4, 8]);
    expect(getEditableItemStateFlags(Game.BUGDOM, flags)).toEqual([{ mask: 2, label: "Open / Activated" }]);
    expect(getEditableItemStateFlags(Game.CRO_MAG, flags)).toEqual([{ mask: 2, label: "Open / Activated" }]);
    expect(getEditableItemStateFlags(Game.NANOSAUR, flags)).toEqual([]);
    expect(getEditableItemStateFlags(Game.MIGHTY_MIKE, flags)).toEqual([]);
  });

  it("resolves every exposed spline type against the selected game", () => {
    for (const globals of [
      OttoGlobals, BugdomGlobals, Bugdom2Globals, NanosaurGlobals, Nanosaur2Globals,
      CroMagGlobals, BillyFrontierGlobals, MightyMikeGlobals,
    ]) {
      for (const type of Object.keys(globals.SPLINE_ITEM_TYPES ?? {}).map(Number)) {
        const spline = getSplineParameterDefinitions(globals.GAME_TYPE, type);
        expect(spline, `${globals.GAME_NAME} spline ${type}`).toBeDefined();
        verifyDefaults(spline);
      }
      for (const type of Object.keys(globals.ITEM_TYPES).map(Number)) {
        verifyDefaults(getTerrainParameterDefinitions(globals.GAME_TYPE, type));
      }
    }
    expect(getSplineParameterDefinitions(Game.BUGDOM_2, 40)).not.toEqual(
      getSplineParameterDefinitions(Game.OTTO_MATIC, 40),
    );
  });

  it("applies native model choices for the active level and scene", () => {
    const town = getTerrainParameterDefinitions(Game.BILLY_FRONTIER, BillyItem.Rock, { levelNum: BillyFrontierLevelType.TownStampede });
    const swamp = getTerrainParameterDefinitions(Game.BILLY_FRONTIER, BillyItem.Rock, { levelNum: BillyFrontierLevelType.SwampStampede });
    expect(isItemParameterValueAllowed(town?.p0, 4)).toBe(false);
    expect(isItemParameterValueAllowed(swamp?.p0, 4)).toBe(true);

    const forest = getTerrainParameterDefinitions(Game.NANOSAUR_2, Nanosaur2Item.Rock, { levelNum: Nanosaur2LevelType.Adventure1 });
    expect(isItemParameterValueAllowed(forest?.p0, 5)).toBe(true);

    const jungle = getTerrainParameterDefinitions(Game.CRO_MAG, CroMagItem.Tree, { levelNum: CroMagLevelType.Jungle });
    expect(jungle?.p0).toMatchObject({ type: "TypeSelector", options: { 0: "Tree 1", 1: "Tree 2" } });
    expect(isItemParameterValueAllowed(jungle?.p0, 11)).toBe(false);

    const fairy = getTerrainParameterDefinitions(Game.MIGHTY_MIKE, 15, { scene: "fairy" });
    const candy = getTerrainParameterDefinitions(Game.MIGHTY_MIKE, 15, { scene: "candy" });
    expect(isItemParameterValueAllowed(fairy?.p0, 14)).toBe(true);
    expect(isItemParameterValueAllowed(candy?.p0, 14)).toBe(false);
  });

  it("keeps Bugdom water height valid when its storage mode changes", () => {
    const water = { type: BugdomItem.WaterPatch, p0: 0, p1: 0, p2: 240, p3: 0 };
    const lawn = { levelNum: BugdomLevelType.Lawn };
    setTerrainItemParameter(Game.BUGDOM, water, "p3", 4, lawn);
    expect(water).toMatchObject({ p2: 0, p3: 4 });
    setTerrainItemParameter(Game.BUGDOM, water, "p2", 6, lawn);
    expect(water.p2).toBe(0);
    setTerrainItemParameter(Game.BUGDOM, water, "p2", 5, lawn);
    expect(water.p2).toBe(5);
    setTerrainItemParameter(Game.BUGDOM, water, "p3", 6, lawn);
    setTerrainItemParameter(Game.BUGDOM, water, "p2", 7, lawn);
    expect(water).toMatchObject({ p2: 7, p3: 6 });

    const imported = { ...water, p2: 240, p3: 4 };
    setTerrainItemParameter(Game.BUGDOM, imported, "p3", 5, lawn);
    expect(imported.p2).toBe(240);
    setTerrainItemParameter(Game.BUGDOM, imported, "p3", 7, lawn);
    expect(imported).toMatchObject({ p2: 0, p3: 7 });
  });

  it("constrains Otto powerup pod fields to the live payload and level", () => {
    const pod = { type: OttoItem.PowerupPod, p0: 0, p1: 0, p2: 255, p3: 0 };
    const farm = { levelNum: OttoLevelType.EarthFarm };
    const blob = { levelNum: OttoLevelType.BlobWorld };
    const cloud = { levelNum: OttoLevelType.Cloud };
    setTerrainItemParameter(Game.OTTO_MATIC, pod, "p0", 6, farm);
    setTerrainItemParameter(Game.OTTO_MATIC, pod, "p3", 4, farm);
    expect(pod).toMatchObject({ p0: 0, p2: 255, p3: 0 });
    setTerrainItemParameter(Game.OTTO_MATIC, pod, "p0", 6, blob);
    setTerrainItemParameter(Game.OTTO_MATIC, pod, "p2", 5, blob);
    expect(pod).toMatchObject({ p0: 6, p2: 0 });
    setTerrainItemParameter(Game.OTTO_MATIC, pod, "p2", 4, blob);
    expect(pod.p2).toBe(4);
    setTerrainItemParameter(Game.OTTO_MATIC, pod, "p0", 0, cloud);
    setTerrainItemParameter(Game.OTTO_MATIC, pod, "p3", 4, cloud);
    expect(pod.p3).toBe(4);
    setTerrainItemParameter(Game.OTTO_MATIC, pod, "p3", 0, farm);
    expect(pod.p3).toBe(0);
  });

  it("guards the normal item placement and type change paths", () => {
    const data: ItemData = { Itms: { 1000: { obj: [], order: 0, name: "Terrain Items List" } } };
    addPlacedItem(data, 100, 200, BugdomItem.Rock, Game.BUGDOM, { levelNum: BugdomLevelType.Pond });
    expect(data.Itms[1000].obj).toHaveLength(0);
    addPlacedItem(data, 100, 200, BugdomItem.WaterPatch, Game.BUGDOM, { levelNum: BugdomLevelType.Pond });
    updateSelectedItemType(data, 0, BugdomItem.Rock, BugdomGlobals, { levelNum: BugdomLevelType.Pond });
    expect(data.Itms[1000].obj[0]).toMatchObject({ type: BugdomItem.WaterPatch, x: 100, z: 200 });
    updateSelectedItemType(data, 0, BugdomItem.Rock, BugdomGlobals, { levelNum: BugdomLevelType.Lawn });
    expect(data.Itms[1000].obj[0]).toMatchObject({ type: BugdomItem.Rock, p0: 0, p1: 0, p2: 0, p3: 0 });
  });

  it("commits only Bugdom 2 slot car variants on a spline", () => {
    const slotCar = { type: Bugdom2SplineItem.PrimeSlotCar, placement: 0.5, p0: 0, p1: 0, p2: 0, p3: 0, flags: 0 };
    const data: SplineData = {
      SpNb: {},
      SpPt: {},
      SpIt: { 1000: { obj: [slotCar] } },
      Spln: { 1000: { name: "Spline List", obj: [], order: 0 } },
    };
    updateSplineItemParam(data, 0, 0, "p0", 2, Bugdom2Globals);
    expect(slotCar.p0).toBe(0);
    updateSplineItemParam(data, 0, 0, "p0", 1, Bugdom2Globals);
    expect(slotCar.p0).toBe(1);
  });
});
