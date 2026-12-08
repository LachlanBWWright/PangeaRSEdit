import { BugdomGlobals, Game, Nanosaur2Globals } from "@/data/globals/globals";
import { z } from "zod";
import { ItemType as BillyItem } from "@/data/items/billyFrontierItemType";
import { ItemType as BugdomItem } from "@/data/items/bugdomItemType";
import { ItemType as Bugdom2Item } from "@/data/items/bugdom2ItemType";
import { ItemType as MightyItem } from "@/data/items/mightyMikeItemType";
import { ItemType as NanosaurItem } from "@/data/items/nanosaurItemType";
import { ItemType as Nanosaur2Item } from "@/data/items/nanosaur2ItemType";
import { ItemType as OttoItem } from "@/data/items/ottoItemType";
import { canPlaceTerrainItem } from "@/data/items/itemParameterDefinitions";
import { getItemName } from "@/data/items/getItemNames";
import { SplineItemType as BillySplineItem } from "@/data/splines/billyFrontierSplineItemType";
import { getActiveSplineItems } from "./levelPlayability";
import { getMetadataResource } from "@/editor/subviews/metadata/metadataResource";
import type { LevelMetadataResource } from "@/python/structSpecs/LevelTypes";
import {
  BillyFrontierLevelType as Billy, BugdomLevelType as Bugdom,
  Bugdom2LevelType as Bugdom2, CroMagLevelType as CroMag,
  Nanosaur2LevelType as Nanosaur2, OttoLevelType as Otto,
} from "@/editor/utils/levelType";

const objectiveItem = z.object({
  type: z.number(), p0: z.number(), p1: z.number(), p3: z.number(),
});
type ObjectiveItem = z.infer<typeof objectiveItem>;

interface ObjectiveLevelData {
  Meta?: unknown;
  Itms?: { 1000: { obj: readonly ObjectiveItem[] } };
  CkPt?: { 1000: { obj: readonly { x1: number; x2: number; z1: number; z2: number }[] } };
  SpIt?: Record<number, { obj: readonly ObjectiveItem[] }>;
  Spln?: { 1000: { obj: readonly { numItems: number; numPoints?: number }[] } };
}

const objectiveLevel = z.object({
  Meta: z.unknown().optional(),
  Itms: z.object({ 1000: z.object({ obj: z.array(objectiveItem) }) }).optional(),
  SpIt: z.record(z.string(), z.object({ obj: z.array(objectiveItem) })).optional(),
  Spln: z.object({ 1000: z.object({ obj: z.array(z.object({
    numItems: z.number().int(), numPoints: z.number().int().optional(),
  })) }) }).optional(),
  CkPt: z.object({
    1000: z.object({ obj: z.array(z.object({ x1: z.number(), x2: z.number(), z1: z.number(), z2: z.number() })) }),
  }).optional(),
});

const duelOpponents: Partial<Record<number, number>> = {
  [Billy.TownDuel1]: 1, [Billy.TownDuel2]: 2, [Billy.TownDuel3]: 3,
  [Billy.SwampDuel1]: 3, [Billy.SwampDuel2]: 3, [Billy.SwampDuel3]: 3,
};

function setting(meta: LevelMetadataResource | undefined, key: string) {
  return meta?.properties[key]?.toLowerCase();
}

function bugdomFamily(meta: LevelMetadataResource | undefined) {
  const family = setting(meta, "level.terrainFamily");
  return family && ["lawn", "pond", "forest", "hive", "night", "anthill"].includes(family)
    ? family : undefined;
}

function enabled(meta: LevelMetadataResource | undefined, key: string, fallback: boolean) {
  const value = setting(meta, key);
  return value === "true" ? true : value === "false" ? false : fallback;
}

function billyMode(level: number, meta?: LevelMetadataResource) {
  const value = setting(meta, "area.mode");
  if (value === "duel" || value === "shootout" || value === "stampede" || value === "target-practice") return value;
  if (level === Billy.TownShootout || level === Billy.SwampShootout) return "shootout";
  if (level === Billy.TownStampede || level === Billy.SwampStampede) return "stampede";
  if (level === Billy.TargetPractice1 || level === Billy.TargetPractice2) return "target-practice";
  return "duel";
}

function bugdom2TunnelDispatch(level: number, meta?: LevelMetadataResource) {
  const stockTunnel = level === Bugdom2.Culvert || level === Bugdom2.Basement;
  const isTunnel = (value: string | undefined) => value === "plumbing" || value === "gutter";
  const area = setting(meta, "level.bugdom2Area");
  const knownTerrainAreas = ["gnome-garden", "sidewalk", "fido", "playroom", "closet", "garbage", "balsa", "park"];
  return {
    initializesTunnel: stockTunnel || isTunnel(setting(meta, "level.tunnel")),
    runsTunnel: isTunnel(area) || (!knownTerrainAreas.includes(area ?? "") && stockTunnel),
  };
}

export function usesTerrainPlayerStart(game: Game, level: number, data?: unknown, metadataEnabled?: boolean): boolean {
  const meta = getMetadataResource(data, game, metadataEnabled);
  if (game === Game.BILLY_FRONTIER) return billyMode(level, meta) !== "target-practice";
  if (game === Game.BUGDOM_2) return !bugdom2TunnelDispatch(level, meta).initializesTunnel;
  return true;
}

function needs(present: boolean, message: string): string[] {
  return present ? [] : [message];
}

function checkOtto(items: readonly ObjectiveItem[], level: number, meta?: LevelMetadataResource): string[] {
  const has = (type: OttoItem) => items.some((item) => item.type === type);
  const issues: string[] = [];
  const blob = enabled(meta, "level.blobBossMachine", level === Otto.BlobBoss);
  const jungle = enabled(meta, "level.jungleBoss", level === Otto.JungleBoss);
  const brain = enabled(meta, "level.brainBoss", level === Otto.BrainBoss);
  if (blob) issues.push(...needs(has(OttoItem.MachineBoss), "Blob Boss needs the machine marker that locates the boss during startup."));
  if (jungle) issues.push(...needs(has(OttoItem.PitcherPlantBoss), "Jungle Boss needs the Pitcher Plant Boss."));
  if (brain) {
      const portals = items.filter(({ type }) => type === OttoItem.BrainPort);
      const ids = new Set(portals.map(({ p0 }) => p0));
      issues.push(
        ...needs(has(OttoItem.Enemy_BrainBoss), "Brain Boss needs the Brain Boss enemy."),
        ...needs(portals.length === 8 && ids.size === 8 && [...ids].every((id) => id >= 0 && id < 8),
          "Brain Boss needs exactly one Brain Port for each ID from 0 through 7."),
      );
  }
  if (blob) return issues;
  const player = setting(meta, "level.player");
  const startsInRocket = player === "rocket-and-robot" ||
    ((player !== "robot" && player !== "saucer") && level !== Otto.BlobBoss && level !== Otto.Saucer);
  const trigger = setting(meta, "level.rocketExitTrigger");
  const usesTractorBeam = trigger === "tractor-beam-active" || (trigger !== "player-landed" && level === Otto.JungleBoss);
  const rocketExit = startsInRocket && (!usesTractorBeam || jungle) &&
    enabled(meta, "level.rocketExit", level === Otto.JungleBoss || level === Otto.BrainBoss);
  const iceSaucer = level === Otto.FireIce && has(OttoItem.IceSaucer);
  if (!rocketExit && !iceSaucer && has(OttoItem.ExitRocket) && !brain &&
    !has(OttoItem.Enemy_BrainBoss) && enabled(meta, "level.rocketBossGate", level === Otto.BrainBoss)) {
    issues.push("The Exit Rocket requires a Brain Boss defeat. Add the boss or disable the rocket's boss gate.");
  }
  if (!rocketExit && !has(OttoItem.ExitRocket) && !iceSaucer) {
    issues.push(level === Otto.FireIce
      ? "Fire and Ice needs the Ice Saucer or an Exit Rocket for the player's escape."
      : "Add an Exit Rocket so the player can leave this Otto Matic level.");
  }
  return issues;
}

function checkBugdom(items: readonly ObjectiveItem[], level: number): string[] {
  const exitLog = items.some(({ type }) => type === BugdomItem.ExitLog);
  switch (level) {
    case Bugdom.HiveAttack:
      return needs(items.some(({ type }) => type === BugdomItem.Stump), "Hive Attack needs the stump and its hive.");
    case Bugdom.QueenBee:
      return needs(exitLog || items.some(({ type, p0 }) => type === BugdomItem.Enemy_QueenBee && p0 === 0),
        "Add the Queen Bee at base 0 or an Exit Log to finish Queen Bee.");
    case Bugdom.AntKing:
      if (exitLog) return [];
      return items.some(({ type, p3 }) => type === BugdomItem.Enemy_KingAnt && p3 === 0)
        ? needs(items.some(({ type }) => type === BugdomItem.KingWaterPipe), "Ant King needs a King Water Pipe so the king can take damage.")
        : ["Ant King needs a real King Ant with its decoy setting off."];
    default:
      return needs(exitLog, "Add an Exit Log so the player can finish this Bugdom level.");
  }
}

function checkBugdom2(items: readonly ObjectiveItem[], level: number, hasFinishLine: boolean, meta?: LevelMetadataResource): string[] {
  const count = (type: Bugdom2Item) => items.filter((item) => item.type === type).length;
  if (bugdom2TunnelDispatch(level, meta).runsTunnel) return [];
  const completion = setting(meta, "level.completion");
  const markerStage = level === Bugdom2.Garden || level === Bugdom2.Closet || level === Bugdom2.Attic;
  const markerOverride = completion === "gnome-garden" || completion === "playroom" || completion === "closet";
  if (hasFinishLine && (markerOverride || (markerStage && completion !== "sidewalk"))) return [];
  const fido = setting(meta, "level.fido") === "fido" || level === Bugdom2.GarbageCan;
  const fidoInit = setting(meta, "level.levelInit");
  const countsFidoEnemies = fidoInit === "fido" ||
    ((fidoInit === undefined || fidoInit === "source-default") && level === Bugdom2.GarbageCan);
  const hasFidoEnemies = count(Bugdom2Item.Enemy_Flea) + count(Bugdom2Item.Enemy_Tick) > 0;
  if (fido && hasFidoEnemies && countsFidoEnemies) return [];
  if (completion === "sidewalk" && markerStage) {
    return ["The Sidewalk marker override controls snakes. Select finish-line completion rules to finish this stage."];
  }
  switch (level) {
    case Bugdom2.Garden:
    case Bugdom2.Closet: // Native Playroom.
    case Bugdom2.Attic: // Native Closet.
      return needs(hasFinishLine, "Add a finish line marker so the player can finish this Bugdom 2 level.");
    case Bugdom2.SlimePit: // Native Sidewalk.
      return needs(count(Bugdom2Item.DogHouse) > 0, "Sidewalk needs a Dog House exit.");
    case Bugdom2.GarbageCan: // Native Fido.
      return [
        ...needs(hasFidoEnemies, "Fido needs a flea or tick so the final defeat can complete the level."),
        ...needs(countsFidoEnemies, "Fido needs Fido level initialization to count its fleas and ticks."),
      ];
    case Bugdom2.GarbageDump: {
      const parts = items.filter(({ type }) => type === Bugdom2Item.GliderPart);
      return needs(parts.some(({ p0 }) => p0 === 0) && parts.some(({ p0 }) => p0 === 2) &&
        parts.filter(({ p0 }) => p0 === 1).length >= 2, "Garbage needs a glider body, two wheels, and a propeller.");
    }
    case Bugdom2.Kingdom: // Native Balsa.
      return needs(count(Bugdom2Item.AntHill) > 0, "Balsa needs at least one anthill to destroy.");
    case Bugdom2.FinalBattle: // Native Park.
      return needs(count(Bugdom2Item.BeeHive) > 0, "Park needs a beehive so the player can rescue its bees.");
    default:
      // The two tunnel stages use their tunnel spline's ending point.
      return [];
  }
}

function checkNanosaur(items: readonly ObjectiveItem[]): string[] {
  const species = new Set(items.filter(({ type }) => type === NanosaurItem.Egg).map(({ p0 }) => p0));
  const missing = [0, 1, 2, 3, 4].filter((id) => !species.has(id));
  return [
    ...needs(missing.length === 0, `Nanosaur needs all five egg species. Missing species IDs: ${missing.join(", ")}.`),
    ...needs(items.some(({ type }) => type === NanosaurItem.TimePortal), "Add a time portal so the eggs can be sent home."),
  ];
}

function checkNanosaur2(items: readonly ObjectiveItem[], level: number, raceCanCountLaps: boolean, meta?: LevelMetadataResource): string[] {
  const defaultRace = level === Nanosaur2.Race1 || level === Nanosaur2.Race2;
  const mode = setting(meta, "level.mode");
  const recognized = mode === "adventure" || mode === "race" || mode === "battle" || mode === "capture-the-flag";
  if (mode === "race" || (!recognized && defaultRace)) {
    const markers = setting(meta, "level.raceMarkers");
    const raceMarkers = markers === "race" || (markers !== "standard" && defaultRace);
    if (!raceMarkers) return ["Enable Race line markers so the selected Nanosaur 2 race can count laps."];
    return needs(raceCanCountLaps, "Add a finish line and at least two checkpoints so the Nanosaur 2 race can count laps.");
  }
  if (mode === "battle" || (!recognized && (level === Nanosaur2.Battle1 || level === Nanosaur2.Battle2))) return [];
  const eggs = items.filter(({ type }) => type === Nanosaur2Item.Egg);
  const wormholes = items.filter(({ type }) => type === Nanosaur2Item.EggWormhole);
  if (mode === "capture-the-flag" || (!recognized && (level === Nanosaur2.Flag1 || level === Nanosaur2.Flag2))) {
    return [0, 1].flatMap((team) => needs(
      eggs.some(({ p0 }) => p0 === team) && wormholes.some(({ p1 }) => p1 === team),
      `Capture the Flag needs both an egg and a team wormhole for player ${team + 1}.`,
    ));
  }
  return [
    ...needs(eggs.length > 0, "Add a rescue egg so the adventure can trigger its exit."),
    ...needs(wormholes.length > 0, "Add an Egg Wormhole so the player can rescue eggs and leave."),
  ];
}

function activeSplineItems(data: ObjectiveLevelData): readonly ObjectiveItem[] {
  return getActiveSplineItems(data.SpIt ?? {}, data.Spln?.[1000]?.obj);
}

const shootoutEnemies = new Set<number>([
  BillyItem.Bandito_Shootout, BillyItem.Shorty_Shootout,
  BillyItem.TremorAlien_Shootout, BillyItem.FrogMan_Shootout,
]);

function checkBilly(data: ObjectiveLevelData, level: number, hasFinishLine: boolean, meta?: LevelMetadataResource): string[] {
  const terrain = data.Itms?.[1000]?.obj ?? [];
  const mode = billyMode(level, meta);
  switch (mode) {
    case "shootout": {
      if (level !== Billy.SwampShootout) {
      return [
        ...needs(hasFinishLine, "Add a stop-line marker so Billy can advance through the shootout."),
        ...needs(activeSplineItems(data).some(({ type }) => type === BillySplineItem.PrimeWalker),
          "Town Shootout needs a Walker on a spline. Defeating it ends the shootout."),
      ];
      }
      const hasLastEnemy = terrain.some(({ type, p0, p1 }) =>
        (shootoutEnemies.has(type) && p0 === 7) || (type === BillyItem.TremorGrave && p1 === 7),
      ) || activeSplineItems(data).some(({ type, p0 }) => type === BillySplineItem.PrimeTremorAlien && p0 === 7);
      return [
        ...needs(hasFinishLine, "Add a stop-line marker so Billy can advance through the shootout."),
        ...needs(hasLastEnemy, "Swamp Shootout needs an enemy at stop 7. Its final defeat ends the shootout."),
      ];
    }
    case "stampede":
      return needs(hasFinishLine, "Add a finish line marker so Billy can finish the stampede.");
    case "target-practice":
      return []; // The target practice runtime builds its own targets.
    default:
      return [];
  }
}

function checkStageLaunch(items: readonly ObjectiveItem[], game: Game, level: number, meta?: LevelMetadataResource): string[] {
  if (game === Game.BUGDOM_2) {
    const { initializesTunnel, runsTunnel } = bugdom2TunnelDispatch(level, meta);
    return needs(initializesTunnel === runsTunnel,
      "Bugdom 2's Gameplay area and Tunnel area settings disagree. Set both to tunnel behavior or restore the original area settings.");
  }
  const family = bugdomFamily(meta);
  if (game === Game.BUGDOM && items.some(({ type }) => type === BugdomItem.KingWaterPipe)) {
    const antKingSetup = level === Bugdom.AntKing || setting(meta, "level.antKing") === "ant-king";
    const hasPipeModel = level === Bugdom.AntHill || level === Bugdom.AntKing;
    if (!antKingSetup || !hasPipeModel) {
      return ["King Water Pipes need the Ant Hill assets and Ant King gameplay setup."];
    }
  }
  if (game === Game.BUGDOM && (family === "hive" || (family === undefined && (level === Bugdom.BeeHive || level === Bugdom.QueenBee)))) {
    return needs(!items.some(({ type, p0 }) => p0 >= 255 &&
      (type === BugdomItem.Detonator || type === BugdomItem.Firecracker || type === BugdomItem.HiveDoor)),
    "Hive doors, detonators, and linked firecrackers must use IDs from 0 to 254.");
  }
  if (game === Game.BILLY_FRONTIER) {
    if (billyMode(level, meta) !== "duel") return [];
    const opponents = duelOpponents[level] ?? Math.min(3, Math.floor(level / 2) + 1);
    const slots = new Set(items.filter(({ type }) => type === BillyItem.Dueler).map(({ p0 }) => p0));
    const missing = Array.from({ length: opponents }, (_, slot) => slot).filter((slot) => !slots.has(slot));
    return needs(missing.length === 0, `This Billy Frontier duel needs opponents in slots ${missing.join(", ")}.`);
  }
  if (game !== Game.OTTO_MATIC) return [];
  const blob = enabled(meta, "level.blobBossMachine", level === Otto.BlobBoss);
  return [
    ...needs(!blob || items.some(({ type }) => type === OttoItem.MachineBoss), "Blob Boss needs the machine marker that locates the boss during startup."),
    ...needs(!items.some(({ type, p0 }) => type === OttoItem.BrainPort && (p0 < 0 || p0 >= 8)),
      "Brain Port IDs must be between 0 and 7. The game indexes the portal table."),
    ...needs(enabled(meta, "level.teleporters", level === Otto.Apocalypse) ||
      !items.some(({ type }) => type === OttoItem.Teleporter),
      "Teleporter items are present but this stage will not initialize their destination table. Enable teleporters or remove those items."),
  ];
}

export function getLevelLaunchIssues(data: ObjectiveLevelData, game: Game, level: number, metadataEnabled?: boolean): string[] {
  const items = data.Itms?.[1000]?.obj ?? [];
  const meta = getMetadataResource(data, game, metadataEnabled);
  const unsafeTypes = new Set(items.filter(({ type }) => !canLoadItem(game, type, level, meta)).map(({ type }) => type));
  const globals = game === Game.BUGDOM ? BugdomGlobals : game === Game.NANOSAUR_2 ? Nanosaur2Globals : undefined;
  return [
    ...[...unsafeTypes].map((type) => `${globals ? getItemName(globals, type) : `Terrain item ${type}`} cannot load in this stage. Remove the item or select a compatible stage.`),
    ...checkStageLaunch(items, game, level, meta),
    ...needs(game !== Game.BILLY_FRONTIER || billyMode(level, meta) !== "shootout" ||
      (data.Spln?.[1000]?.obj[0]?.numPoints ?? 0) > 0,
      "Billy Frontier shootouts need points in spline 0 for the player's route."),
  ];
}

function canLoadItem(game: Game, type: number, level: number, meta?: LevelMetadataResource): boolean {
  if (game === Game.NANOSAUR_2 && type === Nanosaur2Item.Rock) {
    const items = setting(meta, "level.items");
    if (items === "forest" || items === "desert" || items === "swamp") return items !== "swamp";
  }
  if (game === Game.BUGDOM) {
    const family = bugdomFamily(meta);
    if (family) {
      if (type === BugdomItem.Rock) return ["lawn", "forest", "night"].includes(family);
      if (type === BugdomItem.Firecracker) return family === "hive" || family === "night";
      if (type === BugdomItem.Stump) return family === "forest";
      if (type === BugdomItem.HiveDoor) return family === "hive";
    }
  }
  return canPlaceTerrainItem(game, type, { levelNum: level });
}

export function getLevelObjectiveIssues(data: ObjectiveLevelData, game: Game, level: number | undefined, metadataEnabled?: boolean): string[] {
  const items = data.Itms?.[1000]?.obj ?? [];
  const markers = data.CkPt?.[1000]?.obj ?? [];
  const hasFinishLine = markers.some(({ x1, x2, z1, z2 }) => x1 !== x2 || z1 !== z2);
  // Marker zero clears the lap's tags. Remaining tags must exceed half the total.
  const raceCanCountLaps = hasFinishLine && markers.length >= 3;
  if (game === Game.NANOSAUR) return checkNanosaur(items);
  if (game === Game.MIGHTY_MIKE) {
    return needs(items.some(({ type }) => type === MightyItem.Bunny), "Add a bunny so rescuing the last one can finish the area.");
  }
  if (level === undefined) return [];
  const meta = getMetadataResource(data, game, metadataEnabled);
  switch (game) {
    case Game.OTTO_MATIC: return checkOtto(items, level, meta);
    case Game.BUGDOM: return checkBugdom(items, level);
    case Game.BUGDOM_2: return checkBugdom2(items, level, hasFinishLine, meta);
    case Game.NANOSAUR_2: return checkNanosaur2(items, level, raceCanCountLaps, meta);
    case Game.CRO_MAG: {
      const mode = setting(meta, "track.mode");
      const isRace = mode === undefined || mode === "source-default"
        ? level >= CroMag.Desert && level <= CroMag.Atlantis
        : mode === "race";
      return needs(!isRace || raceCanCountLaps,
        "Add a finish line and at least two checkpoints so the Cro-Mag Rally race can count laps.");
    }
    case Game.BILLY_FRONTIER: return checkBilly(data, level, hasFinishLine, meta);
  }
}

export function getExportObjectiveIssues(data: unknown, game: Game, level: number | undefined): string[] {
  if (level === undefined && game !== Game.NANOSAUR && game !== Game.MIGHTY_MIKE) return [];
  const parsed = objectiveLevel.safeParse(data);
  if (!parsed.success) return ["The level objectives could not be read from its items and checkpoints."];
  const launch = level === undefined ? [] : getLevelLaunchIssues(parsed.data, game, level);
  return [...new Set([...launch, ...getLevelObjectiveIssues(parsed.data, game, level)])];
}
