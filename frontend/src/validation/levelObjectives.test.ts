import { afterEach, describe, expect, it } from "vitest";
import { getFeatureFlags, setFeatureFlags } from "@/config/featureFlags";
import { Game } from "@/data/globals/globals";
import { ItemType as BillyItem } from "@/data/items/billyFrontierItemType";
import { ItemType as BugdomItem } from "@/data/items/bugdomItemType";
import { ItemType as Bugdom2Item } from "@/data/items/bugdom2ItemType";
import { ItemType as MightyItem } from "@/data/items/mightyMikeItemType";
import { ItemType as NanosaurItem } from "@/data/items/nanosaurItemType";
import { ItemType as Nanosaur2Item } from "@/data/items/nanosaur2ItemType";
import { ItemType as OttoItem } from "@/data/items/ottoItemType";
import { SplineItemType as BillySplineItem } from "@/data/splines/billyFrontierSplineItemType";
import {
  BillyFrontierLevelType as Billy, BugdomLevelType as Bugdom, Bugdom2LevelType as Bugdom2,
  CroMagLevelType as CroMag, Nanosaur2LevelType as Nanosaur2, OttoLevelType as Otto,
} from "@/editor/utils/levelType";
import { getExportObjectiveIssues, getLevelLaunchIssues, getLevelObjectiveIssues, usesTerrainPlayerStart } from "./levelObjectives";

function item(type: number, p0 = 0, p1 = 0, p3 = 0) {
  return { type, p0, p1, p3 };
}

function map(obj: ReturnType<typeof item>[] = [], markerCount = 0) {
  return {
    Itms: { 1000: { obj } },
    CkPt: { 1000: { obj: Array.from({ length: markerCount }, (_, i) => ({ x1: 0, x2: 5, z1: i, z2: i })) } },
  };
}

const initialFlags = getFeatureFlags();
afterEach(() => {
  expect(setFeatureFlags(initialFlags).isOk()).toBe(true);
});

function withMetadata(game: string, properties: Record<string, string>, data = map()) {
  return { ...data, Meta: { 1000: { obj: { schemaVersion: 1, game, identity: "custom", properties } } } };
}

describe("runtime metadata and validation", () => {
  it("honors Billy's activity override in launch, objective, and export checks", () => {
    const practice = withMetadata("billyfrontier", { "area.mode": "target-practice" });
    expect(setFeatureFlags({ ...initialFlags, levelMetadata: true }).isOk()).toBe(true);
    expect(usesTerrainPlayerStart(Game.BILLY_FRONTIER, Billy.TownDuel1, practice)).toBe(false);
    expect(getExportObjectiveIssues(practice, Game.BILLY_FRONTIER, Billy.TownDuel1)).toEqual([]);
    const original = withMetadata("billyfrontier", { "area.mode": "source-default" });
    expect(usesTerrainPlayerStart(Game.BILLY_FRONTIER, Billy.TownDuel1, original)).toBe(true);
    expect(setFeatureFlags({ ...initialFlags, levelMetadata: false }).isOk()).toBe(true);
    expect(usesTerrainPlayerStart(Game.BILLY_FRONTIER, Billy.TownDuel1, practice)).toBe(true);
    expect(getExportObjectiveIssues(practice, Game.BILLY_FRONTIER, Billy.TownDuel1)).toHaveLength(1);
    expect(usesTerrainPlayerStart(Game.BILLY_FRONTIER, Billy.TownDuel1, practice, true)).toBe(false);
  });

  it("catches Bugdom 2's separately configured tunnel initializer and area loop", () => {
    const data = withMetadata("bugdom2", { "level.bugdom2Area": "plumbing" });
    expect(getLevelLaunchIssues(data, Game.BUGDOM_2, Bugdom2.Garden, true).join()).toContain("settings disagree");
    const matching = withMetadata("bugdom2", { "level.bugdom2Area": "plumbing", "level.tunnel": "plumbing" });
    expect(getLevelLaunchIssues(matching, Game.BUGDOM_2, Bugdom2.Garden, true)).toEqual([]);
    expect(usesTerrainPlayerStart(Game.BUGDOM_2, Bugdom2.Garden, matching, true)).toBe(false);
    expect(usesTerrainPlayerStart(Game.BUGDOM_2, Bugdom2.Garden, matching, false)).toBe(true);
  });

  it("catches teleporters left active without their destination table", () => {
    const data = withMetadata("ottomatic", { "level.teleporters": "false" },
      map([item(OttoItem.Teleporter, 0, 1), item(OttoItem.Teleporter, 1, 0)]));
    expect(getLevelLaunchIssues(data, Game.OTTO_MATIC, Otto.Apocalypse, true).join()).toContain("destination table");
    expect(getLevelLaunchIssues(data, Game.OTTO_MATIC, Otto.Apocalypse, false)).toEqual([]);
    expect(getLevelLaunchIssues(data, Game.OTTO_MATIC, Otto.EarthFarm, false).join()).toContain("destination table");
    const enabled = withMetadata("ottomatic", { "level.teleporters": "true" }, data);
    expect(getLevelLaunchIssues(enabled, Game.OTTO_MATIC, Otto.EarthFarm, true)).toEqual([]);
  });

  it("checks Nanosaur 2's gameplay mode, independent race markers, and item family", () => {
    expect(setFeatureFlags({ ...initialFlags, levelMetadata: true }).isOk()).toBe(true);
    const race = withMetadata("nanosaur2", { "level.mode": "race" }, map([], 3));
    expect(getLevelObjectiveIssues(race, Game.NANOSAUR_2, Nanosaur2.Adventure1).join()).toContain("Enable Race line markers");
    const raceWithMarkers = withMetadata("nanosaur2", { "level.mode": "race", "level.raceMarkers": "race" }, map([], 3));
    expect(getLevelObjectiveIssues(raceWithMarkers, Game.NANOSAUR_2, Nanosaur2.Adventure1)).toEqual([]);
    const forest = withMetadata("nanosaur2", { "level.items": "forest" }, map([item(Nanosaur2Item.Rock)]));
    expect(getLevelLaunchIssues(forest, Game.NANOSAUR_2, Nanosaur2.Adventure3)).toEqual([]);
  });

  it("updates Cro-Mag scoring and Bugdom 2 completion without changing stage identity", () => {
    expect(setFeatureFlags({ ...initialFlags, levelMetadata: true }).isOk()).toBe(true);
    expect(getExportObjectiveIssues(withMetadata("cromag", { "track.mode": "battle" }), Game.CRO_MAG, CroMag.Desert)).toEqual([]);
    expect(getExportObjectiveIssues(withMetadata("cromag", { "track.mode": "race" }), Game.CRO_MAG, CroMag.Coliseum)).toHaveLength(1);
    const gardenFinish = withMetadata("bugdom2", { "level.completion": "gnome-garden" }, map([], 1));
    expect(getExportObjectiveIssues(gardenFinish, Game.BUGDOM_2, Bugdom2.SlimePit)).toEqual([]);
    expect(getExportObjectiveIssues(gardenFinish, Game.BUGDOM_2, Bugdom2.Culvert)).toEqual([]);
  });

  it("checks Bugdom terrain items against the overridden family", () => {
    expect(setFeatureFlags({ ...initialFlags, levelMetadata: true }).isOk()).toBe(true);
    const night = withMetadata("bugdom1", { "level.terrainFamily": "night" }, map([item(BugdomItem.Firecracker, 1)]));
    const hive = withMetadata("bugdom1", { "level.terrainFamily": "hive" }, map([item(BugdomItem.Firecracker, 255)]));
    expect(getLevelLaunchIssues(night, Game.BUGDOM, Bugdom.Lawn)).toEqual([]);
    expect(getLevelLaunchIssues(hive, Game.BUGDOM, Bugdom.Lawn).join()).toContain("IDs from 0 to 254");
  });

  it("honors Otto boss startup switches without exempting unsafe portal IDs", () => {
    expect(setFeatureFlags({ ...initialFlags, levelMetadata: true }).isOk()).toBe(true);
    const withoutBoss = withMetadata("ottomatic", { "level.blobBossMachine": "false" }, map([item(OttoItem.ExitRocket)]));
    expect(getExportObjectiveIssues(withoutBoss, Game.OTTO_MATIC, Otto.BlobBoss)).toEqual([]);
    const forceBoss = withMetadata("ottomatic", { "level.blobBossMachine": "true" });
    expect(getLevelLaunchIssues(forceBoss, Game.OTTO_MATIC, Otto.EarthFarm).join()).toContain("machine marker");
    const unsafe = withMetadata("ottomatic", { "level.brainBoss": "false" }, map([item(OttoItem.BrainPort, 8)]));
    expect(getLevelLaunchIssues(unsafe, Game.OTTO_MATIC, Otto.BrainBoss)).toHaveLength(1);
    expect(getLevelLaunchIssues(withMetadata("cromag", { "level.blobBossMachine": "false" }), Game.OTTO_MATIC, Otto.BlobBoss)).toHaveLength(1);
  });
});

describe("native level objectives", () => {
  it("requires a route in Billy shootout spline zero even when later splines have points", () => {
    const twoSplines = { ...map(), Spln: { 1000: { obj: [
      { numItems: 0, numPoints: 0 }, { numItems: 1, numPoints: 100 },
    ] } } };
    expect(getLevelLaunchIssues(twoSplines, Game.BILLY_FRONTIER, Billy.TownShootout)).toContain(
      "Billy Frontier shootouts need points in spline 0 for the player's route.",
    );
    expect(getLevelLaunchIssues({ ...map(), Spln: { 1000: { obj: [
      { numItems: 0, numPoints: 100 },
    ] } } }, Game.BILLY_FRONTIER, Billy.TownShootout)).toEqual([]);
  });

  it("requires Bugdom's water pipe when the real Ant King must take damage", () => {
    const king = item(BugdomItem.Enemy_KingAnt);
    expect(getLevelObjectiveIssues(map([king]), Game.BUGDOM, Bugdom.AntKing).join()).toContain("King Water Pipe");
    expect(getLevelObjectiveIssues(map([king, item(BugdomItem.KingWaterPipe)]), Game.BUGDOM, Bugdom.AntKing)).toEqual([]);
    expect(getLevelObjectiveIssues(map([king, item(BugdomItem.ExitLog)]), Game.BUGDOM, Bugdom.AntKing)).toEqual([]);
  });

  it("requires both the Ant King setup and the original Ant Hill pipe assets", () => {
    const pipe = map([item(BugdomItem.KingWaterPipe)]);
    const custom = withMetadata("bugdom1", { "level.antKing": "ant-king", "level.terrainFamily": "anthill" }, pipe);
    expect(getLevelLaunchIssues(pipe, Game.BUGDOM, Bugdom.AntHill, true).join()).toContain("Ant King gameplay setup");
    expect(getLevelLaunchIssues(custom, Game.BUGDOM, Bugdom.AntHill, true)).toEqual([]);
    expect(getLevelLaunchIssues(custom, Game.BUGDOM, Bugdom.Lawn, true).join()).toContain("Ant Hill assets");
  });

  it("handles Otto's explicit boss gate independently of the Brain Boss setup switch", () => {
    const exit = map([item(OttoItem.ExitRocket)]);
    const guarded = withMetadata("ottomatic", { "level.rocketBossGate": "true" }, exit);
    expect(getLevelObjectiveIssues(guarded, Game.OTTO_MATIC, Otto.EarthFarm, true).join()).toContain("requires a Brain Boss defeat");
    expect(getLevelObjectiveIssues(guarded, Game.OTTO_MATIC, Otto.EarthFarm, false)).toEqual([]);
  });

  it("requires Bugdom 2 to initialize the counters used by Fido completion", () => {
    const fido = map([item(Bugdom2Item.Enemy_Flea)]);
    const mismatched = withMetadata("bugdom2", { "level.levelInit": "sidewalk" }, fido);
    expect(getLevelObjectiveIssues(mismatched, Game.BUGDOM_2, Bugdom2.GarbageCan, true).join()).toContain("count its fleas and ticks");
    expect(getLevelObjectiveIssues(mismatched, Game.BUGDOM_2, Bugdom2.GarbageCan, false)).toEqual([]);
    const custom = withMetadata("bugdom2", { "level.fido": "fido", "level.levelInit": "fido" }, fido);
    expect(getLevelObjectiveIssues(custom, Game.BUGDOM_2, Bugdom2.SlimePit, true)).toEqual([]);
  });

  it("distinguishes Otto rocket exits, Ice Saucer escapes, and boss startup hazards", () => {
    const rocket = map([item(OttoItem.ExitRocket)]);
    expect(getLevelObjectiveIssues(rocket, Game.OTTO_MATIC, Otto.EarthFarm)).toEqual([]);
    expect(getLevelObjectiveIssues(map(), Game.OTTO_MATIC, Otto.FireIce).join()).toContain("Ice Saucer");
    expect(getLevelLaunchIssues(rocket, Game.OTTO_MATIC, Otto.BlobBoss).join()).toContain("machine marker");
    expect(getLevelLaunchIssues(map([item(OttoItem.BrainPort, 8)]), Game.OTTO_MATIC, Otto.BrainBoss)).toHaveLength(1);
    const duplicatePorts = map([item(OttoItem.Enemy_BrainBoss), ...Array.from({ length: 8 }, () => item(OttoItem.BrainPort))]);
    expect(getLevelObjectiveIssues(duplicatePorts, Game.OTTO_MATIC, Otto.BrainBoss)).toHaveLength(1);
  });

  it("requires the real Bugdom bosses and recognizes the flight hive", () => {
    expect(getLevelObjectiveIssues(map([item(BugdomItem.Stump)]), Game.BUGDOM, Bugdom.HiveAttack)).toEqual([]);
    expect(getLevelObjectiveIssues(map([item(BugdomItem.Enemy_QueenBee, 1)]), Game.BUGDOM, Bugdom.QueenBee)).toHaveLength(1);
    expect(getLevelObjectiveIssues(map([item(BugdomItem.Enemy_KingAnt, 0, 0, 1)]), Game.BUGDOM, Bugdom.AntKing)).toHaveLength(1);
    expect(getLevelObjectiveIssues(map([item(BugdomItem.ExitLog)]), Game.BUGDOM, Bugdom.Training)).toEqual([]);
  });

  it("distinguishes Bugdom 2 finish lines, the glider, the park hive, and tunnel stages", () => {
    expect(getLevelObjectiveIssues(map([], 1), Game.BUGDOM_2, Bugdom2.Garden)).toEqual([]);
    expect(getLevelObjectiveIssues(map(), Game.BUGDOM_2, Bugdom2.Culvert)).toEqual([]);
    expect(getLevelObjectiveIssues(map(), Game.BUGDOM_2, Bugdom2.FinalBattle).join()).toContain("beehive");
    const parts = [0, 1, 2].map((part) => item(Bugdom2Item.GliderPart, part));
    expect(getLevelObjectiveIssues(map(parts), Game.BUGDOM_2, Bugdom2.GarbageDump).join()).toContain("two wheels");
    expect(getLevelObjectiveIssues(map([...parts, item(Bugdom2Item.GliderPart, 1)]), Game.BUGDOM_2, Bugdom2.GarbageDump)).toEqual([]);
  });

  it("distinguishes Nanosaur's five species from Nanosaur 2 adventure, race, battle, and CTF", () => {
    const eggs = [0, 1, 2, 3, 4].map((species) => item(NanosaurItem.Egg, species));
    expect(getLevelObjectiveIssues(map(eggs), Game.NANOSAUR, undefined).join()).toContain("time portal");
    expect(getLevelObjectiveIssues(map([...eggs.slice(0, 4), item(NanosaurItem.TimePortal)]), Game.NANOSAUR, undefined).join()).toContain("IDs: 4");
    expect(getLevelObjectiveIssues(map(), Game.NANOSAUR_2, Nanosaur2.Adventure1)).toHaveLength(2);
    expect(getLevelObjectiveIssues(map([], 2), Game.NANOSAUR_2, Nanosaur2.Race1)).toHaveLength(1);
    expect(getLevelObjectiveIssues(map([], 3), Game.NANOSAUR_2, Nanosaur2.Race1)).toEqual([]);
    expect(getLevelObjectiveIssues(map(), Game.NANOSAUR_2, Nanosaur2.Battle1)).toEqual([]);
    const onlyTeamOne = map([item(Nanosaur2Item.Egg), item(Nanosaur2Item.EggWormhole)]);
    expect(getLevelObjectiveIssues(onlyTeamOne, Game.NANOSAUR_2, Nanosaur2.Flag1)).toEqual([
      "Capture the Flag needs both an egg and a team wormhole for player 2.",
    ]);
  });

  it("keeps Nanosaur's five-species goal when a companion Meta resource is present", () => {
    const eggs = [0, 1, 2, 3, 5].map((species) => item(NanosaurItem.Egg, species));
    const data = withMetadata("nanosaur1", { "level.id": "0" }, map([...eggs, item(NanosaurItem.TimePortal)]));
    expect(getLevelObjectiveIssues(data, Game.NANOSAUR, 0, true)).toEqual([
      "Nanosaur needs all five egg species. Missing species IDs: 4.",
    ]);
  });

  it("requires checkpoints for Cro-Mag races and leaves arenas free of racing requirements", () => {
    expect(getLevelObjectiveIssues(map(), Game.CRO_MAG, CroMag.Desert)).toHaveLength(1);
    expect(getLevelObjectiveIssues(map([], 1), Game.CRO_MAG, CroMag.Desert)).toHaveLength(1);
    expect(getLevelObjectiveIssues(map([], 3), Game.CRO_MAG, CroMag.Desert)).toEqual([]);
    expect(getLevelObjectiveIssues(map(), Game.CRO_MAG, CroMag.Coliseum)).toEqual([]);
  });

  it("requires Billy opponents by difficulty and distinguishes stop lines from target practice", () => {
    const oneDueler = map([item(BillyItem.Dueler, 0)]);
    expect(getLevelLaunchIssues(oneDueler, Game.BILLY_FRONTIER, Billy.TownDuel1)).toEqual([]);
    expect(getLevelLaunchIssues(oneDueler, Game.BILLY_FRONTIER, Billy.TownDuel2).join()).toContain("slots 1");
    expect(getLevelLaunchIssues(oneDueler, Game.BILLY_FRONTIER, Billy.SwampDuel1).join()).toContain("slots 1, 2");
    expect(getLevelObjectiveIssues(map(), Game.BILLY_FRONTIER, Billy.SwampShootout).join()).toContain("stop-line");
    expect(getLevelObjectiveIssues(map(), Game.BILLY_FRONTIER, Billy.TownStampede).join()).toContain("finish line");
    expect(getLevelObjectiveIssues(map(), Game.BILLY_FRONTIER, Billy.TargetPractice1)).toEqual([]);
  });

  it("finds Billy's different shootout finales in the resources used by each mode", () => {
    const withWalker = { ...map([], 1), SpIt: { 1000: { obj: [item(BillySplineItem.PrimeWalker)] } } };
    expect(getLevelObjectiveIssues(withWalker, Game.BILLY_FRONTIER, Billy.TownShootout)).toEqual([]);
    expect(getLevelObjectiveIssues(map([], 1), Game.BILLY_FRONTIER, Billy.TownShootout).join()).toContain("Walker");
    const wrongStop = map([item(BillyItem.TremorGrave, 7, 6)], 1);
    const finalStop = map([item(BillyItem.TremorGrave, 0, 7)], 1);
    expect(getLevelObjectiveIssues(wrongStop, Game.BILLY_FRONTIER, Billy.SwampShootout).join()).toContain("stop 7");
    expect(getLevelObjectiveIssues(finalStop, Game.BILLY_FRONTIER, Billy.SwampShootout)).toEqual([]);
  });

  it("requires Mighty Mike bunnies without treating the unused finish-line item as an exit", () => {
    expect(getLevelObjectiveIssues(map([item(MightyItem.FinishLine)]), Game.MIGHTY_MIKE, undefined).join()).toContain("bunny");
    expect(getLevelObjectiveIssues(map([item(MightyItem.Bunny)]), Game.MIGHTY_MIKE, undefined)).toEqual([]);
    const bonusScene = withMetadata("mightymike", { "scene.bonus": "mystic-island" }, map([item(MightyItem.FinishLine)]));
    expect(getLevelObjectiveIssues(bonusScene, Game.MIGHTY_MIKE, undefined, true).join()).toContain("bunny");
  });

  it("uses a known stage when validating an export and avoids guessing an unknown profile", () => {
    expect(getExportObjectiveIssues(map(), Game.OTTO_MATIC, undefined)).toEqual([]);
    expect(getExportObjectiveIssues(map(), Game.OTTO_MATIC, Otto.BlobBoss)).toEqual([
      "Blob Boss needs the machine marker that locates the boss during startup.",
    ]);
    expect(getExportObjectiveIssues(map(), Game.MIGHTY_MIKE, undefined).join()).toContain("bunny");
  });

  it("does not require a terrain start for target practice or tunnel runtimes", () => {
    expect(usesTerrainPlayerStart(Game.BILLY_FRONTIER, Billy.TargetPractice1)).toBe(false);
    expect(usesTerrainPlayerStart(Game.BILLY_FRONTIER, Billy.TownDuel1)).toBe(true);
    expect(usesTerrainPlayerStart(Game.BUGDOM_2, Bugdom2.Culvert)).toBe(false);
    expect(usesTerrainPlayerStart(Game.BUGDOM_2, Bugdom2.Garden)).toBe(true);
  });

  it("checks level-specific native spawn restrictions against the selected stage", () => {
    const rock = map([item(Nanosaur2Item.Rock)]);
    expect(getLevelLaunchIssues(rock, Game.NANOSAUR_2, Nanosaur2.Adventure1)).toEqual([]);
    expect(getLevelLaunchIssues(rock, Game.NANOSAUR_2, Nanosaur2.Adventure3).join()).toContain("cannot load");
    const firecracker = map([item(BugdomItem.Firecracker)]);
    expect(getLevelLaunchIssues(firecracker, Game.BUGDOM, Bugdom.NightAttack)).toEqual([]);
    expect(getLevelLaunchIssues(firecracker, Game.BUGDOM, Bugdom.Lawn).join()).toContain("cannot load");
  });
});
