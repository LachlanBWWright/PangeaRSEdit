import { err, ok, type Result } from "neverthrow";
import { z } from "zod";
import { Game } from "@/data/globals/globals";
import { ItemType as OttoItem } from "@/data/items/ottoItemType";
import { ItemType as MightyItem } from "@/data/items/mightyMikeItemType";
import { ItemType as NanosaurItem } from "@/data/items/nanosaurItemType";
import { ItemType as Nanosaur2Item } from "@/data/items/nanosaur2ItemType";
import { SplineItemType as OttoSpline } from "@/data/splines/ottoSplineItemType";
import { SplineItemType as BillySpline } from "@/data/splines/billyFrontierSplineItemType";
import { getMetadataResource } from "@/editor/subviews/metadata/metadataResource";

const item = z.object({
  type: z.number().int(),
  p0: z.number().int(),
  p1: z.number().int(),
  p2: z.number().int(),
  p3: z.number().int().default(0),
});
const list = z.object({ obj: z.array(item) });
const resources = z.object({
  Itms: z.object({ 1000: list }),
  SpIt: z.record(z.string(), list).optional(),
  Spln: z.object({
    1000: z.object({ obj: z.array(z.object({ numItems: z.number().int() })) }),
  }).optional(),
});
const lineMarkerResources = z.object({
  CkPt: z.object({
    1000: z.object({
      obj: z.array(z.object({
        x1: z.number(), z1: z.number(), x2: z.number(), z2: z.number(),
      })),
    }),
  }).optional(),
});
type Item = z.infer<typeof item>;

export function getActiveSplineItems<T>(
  lists: Record<number, { obj: readonly T[] }>,
  definitions: readonly { numItems: number }[] | undefined,
): T[] {
  if (definitions === undefined) return Object.values(lists).flatMap(({ obj }) => obj);
  return definitions.flatMap(({ numItems }, index) =>
    lists[1000 + index]?.obj.slice(0, Math.max(0, numItems)) ?? [],
  );
}

function checkBumperCarAreas(terrain: Item[], buildsPowerNetwork: boolean): string[] {
  const issues: string[] = [];
  const cars = new Set<string>();
  const generators = new Map<number, number[]>();
  for (const { type, p0: id, p1: area } of terrain) {
    const car = type === OttoItem.BumperCar;
    const generator = type === OttoItem.BumperCarPowerPost;
    if (!car && !generator && type !== OttoItem.BumperCarGate) continue;
    if (area < 0 || area >= 3) {
      issues.push(`Bumper car item uses area ${area}. Use an area from 0 to 2.`);
      continue;
    }
    if (car || generator) {
      if (id < 0 || id >= 8) {
        issues.push(`Bumper car area ${area} uses ${car ? "car" : "power post"} ID ${id}. Use an ID from 0 to 7.`);
        continue;
      }
    }
    if (car) {
      const key = `${area}:${id}`;
      if (cars.has(key)) issues.push(`Bumper car area ${area} has duplicate car ID ${id}.`);
      cars.add(key);
    }
    if (generator) {
      const ids = generators.get(area) ?? [];
      ids.push(id);
      generators.set(area, ids);
    }
  }
  // Native beam rendering indexes power posts by their count, starting at zero.
  for (const [area, ids] of generators) {
    if (buildsPowerNetwork && !hasSequentialIds(ids)) issues.push(`Number the power posts in bumper car area ${area} consecutively from 0, without duplicates.`);
  }
  return issues;
}

function hasSequentialIds(ids: number[]): boolean {
  return new Set(ids).size === ids.length && ids.every((id) => id >= 0 && id < ids.length);
}

function checkNanosaur2Eggs(terrain: Item[]): string[] {
  const counts = new Map<number, number>();
  for (const { type, p0 } of terrain) {
    if (type === Nanosaur2Item.Egg) counts.set(p0, (counts.get(p0) ?? 0) + 1);
  }
  const issues: string[] = [];
  if ([...counts.keys()].some((color) => color < 0 || color >= 5)) {
    issues.push("Nanosaur 2 egg colors must be between 0 and 4.");
  }
  for (const [color, count] of counts) {
    if (color >= 0 && color < 5 && count > 255) {
      issues.push(`Nanosaur 2 egg color ${color} has ${count} eggs. The game can count up to 255 per color.`);
    }
  }
  return issues;
}

function checkNanosaurPortals(terrain: Item[]): string[] {
  const ids = terrain.filter(({ type }) => type === NanosaurItem.TimePortal).map(({ p0 }) => p0);
  // The compass iterates the occupied prefix of the eight-entry native array.
  return ids.length <= 8 && hasSequentialIds(ids)
    ? []
    : ["Number Nanosaur time portals consecutively from 0, with at most eight portals and no duplicate IDs."];
}

function checkLineMarkers(data: unknown, label: string, max: number): string[] {
  const parsed = lineMarkerResources.safeParse(data);
  if (!parsed.success) return [`The ${label} checkpoint list is malformed.`];
  const checkpoints = parsed.data.CkPt?.[1000].obj ?? [];
  const issues: string[] = [];
  if (checkpoints.length > max) issues.push(`${label} supports at most ${max} checkpoints.`);
  checkpoints.forEach(({ x1, z1, x2, z2 }, index) => {
    if (x1 === x2 && z1 === z2) issues.push(`${label} checkpoint ${index + 1} needs two distinct endpoints.`);
  });
  return issues;
}

const mightyMikeKeyItems = new Set<number>([
  MightyItem.Key, MightyItem.ClownDoor, MightyItem.CandyDoor,
  MightyItem.JurassicDoor, MightyItem.FairyDoor, MightyItem.BargainDoor,
]);

function checkMightyMikeLinks(terrain: Item[]): string[] {
  // Native trigger lookup uses the first marker whose role is exactly 1.
  const markers = terrain.filter(({ type }) => type === MightyItem.Teleport);
  const destinations = new Set(markers.filter(({ p0 }) => p0 === 1).map(({ p1 }) => p1));
  const issues = markers
    .filter(({ p0, p1 }) => p0 !== 1 && !destinations.has(p1))
    .map(({ p1 }) => `Teleport source ${p1} has no matching destination.`);
  if (terrain.some(({ type, p0 }) => mightyMikeKeyItems.has(type) && (p0 < 0 || p0 > 5))) {
    issues.push("Mighty Mike keys and doors must use key slots from 0 to 5.");
  }
  return issues;
}

function checkOttoLinks(terrain: Item[], splines: Item[], settings?: Record<string, string>): string[] {
  const issues: string[] = [];
  const teleporters = terrain.filter(({ type }) => type === OttoItem.Teleporter);
  const teleporterIds = new Set(teleporters.map(({ p0 }) => p0));
  for (const { p0, p1 } of teleporters) {
    if (p0 < 0 || p0 >= 20) issues.push(`Teleporter ID ${p0} must be between 0 and 19.`);
    if (p1 < 0 || p1 >= 20 || !teleporterIds.has(p1)) {
      issues.push(`Teleporter ${p0} has no valid destination with ID ${p1}.`);
    }
  }
  if (teleporterIds.size !== teleporters.length) issues.push("Teleporter IDs must be unique.");

  const ziplines = new Map<number, { starts: number; ends: number }>();
  for (const { type, p0, p1 } of terrain) {
    if (type !== OttoItem.ZipLinePost) continue;
    const counts = ziplines.get(p0) ?? { starts: 0, ends: 0 };
    if (p1 === 0) counts.starts++;
    else counts.ends++;
    ziplines.set(p0, counts);
  }
  for (const [id, { starts, ends }] of ziplines) {
    if (id < 0 || id >= 15) issues.push(`Zipline ID ${id} must be between 0 and 14.`);
    if (settings?.["level.zipLines"]?.toLowerCase() !== "false" && (starts !== 1 || ends !== 1)) {
      issues.push(`Zipline ${id} needs one start and one end. Found ${starts} start(s) and ${ends} end(s).`);
    }
  }

  const magnets = splines.filter(({ type }) => type === OttoSpline.MagnetMonster);
  const magnetIds = new Set(magnets.map(({ p0 }) => p0));
  if (magnetIds.size !== magnets.length) issues.push("Magnet Monster IDs must be unique.");
  for (const id of magnetIds) {
    if (id < 0 || id >= 5) issues.push(`Magnet Monster ID ${id} must be between 0 and 4.`);
  }
  for (const { type, p0, p2 } of terrain) {
    if (type === OttoItem.PowerupPod && p0 === 6 && (p2 < 0 || p2 >= 5 || !magnetIds.has(p2))) {
      issues.push(`Magnet powerup pod needs a spline Magnet Monster with ID ${p2}.`);
    }
  }
  return [...issues, ...checkBumperCarAreas(terrain, settings?.["level.bumperCars"]?.toLowerCase() !== "false")];
}

export function validateLevelPlayability(
  data: unknown,
  game: Game,
  requireSpawn: boolean,
  metadataEnabled?: boolean,
  launchMode?: "direct-preview",
): Result<void, string> {
  const parsed = resources.safeParse(data);
  if (!parsed.success) return err("The level item list is missing or malformed.");

  const terrain = parsed.data.Itms[1000].obj;
  const splineItems = parsed.data.SpIt ?? {};
  const definitions = parsed.data.Spln?.[1000].obj;
  const splines = getActiveSplineItems(splineItems, definitions);
  const issues = game === Game.OTTO_MATIC
    ? checkOttoLinks(terrain, splines, getMetadataResource(data, game, metadataEnabled)?.properties)
    : [];
  definitions?.forEach(({ numItems }, index) => {
    if (numItems < 0 || numItems > (splineItems[1000 + index]?.obj.length ?? 0)) {
      issues.push(`Spline ${index + 1} declares ${numItems} items, but its item list does not contain them.`);
    }
  });
  if (game === Game.NANOSAUR) issues.push(...checkNanosaurPortals(terrain));
  if (game === Game.CRO_MAG) issues.push(...checkLineMarkers(data, "Cro-Mag Rally", 100));
  if (game === Game.NANOSAUR_2) issues.push(...checkLineMarkers(data, "Nanosaur 2", 100));
  if (game === Game.BUGDOM_2) issues.push(...checkLineMarkers(data, "Bugdom 2", 20));
  if (game === Game.BILLY_FRONTIER) {
    issues.push(...checkLineMarkers(data, "Billy Frontier", 20));
    if (splines.some(({ type, p0 }) => type === BillySpline.PrimeTremorAlien && (p0 < 0 || p0 >= 20))) {
      issues.push("Billy Frontier spline Tremor Aliens must use shootout stops from 0 to 19.");
    }
  }
  if (game === Game.NANOSAUR_2) issues.push(...checkNanosaur2Eggs(terrain));
  if (game === Game.MIGHTY_MIKE) issues.push(...checkMightyMikeLinks(terrain));
  const startType = game === Game.MIGHTY_MIKE ? MightyItem.PlayerStartCoords : 0;
  const starts = terrain.filter(({ type }) => type === startType);
  const numberedStarts = game === Game.NANOSAUR_2 || game === Game.CRO_MAG;
  if (numberedStarts) {
    const seen = new Set<string>();
    for (const { p0, p3 } of starts) {
      if (p0 < 0 || p0 >= (game === Game.CRO_MAG ? 6 : 2)) continue;
      const captureFlag = game === Game.CRO_MAG && (p3 & 1) !== 0;
      const key = `${p0}:${captureFlag}`;
      if (seen.has(key)) issues.push(`Player slot ${p0} has duplicate start markers${captureFlag ? " for Capture the Flag" : ""}.`);
      seen.add(key);
    }
  }
  const croMagPractice = game === Game.CRO_MAG && launchMode === "direct-preview";
  if (requireSpawn && !starts.some(({ p0, p3 }) => (!numberedStarts || p0 === 0) && (!croMagPractice || (p3 & 1) === 0)) &&
      !(game === Game.BILLY_FRONTIER && splines.some(({ type }) => type === 0))) {
    issues.unshift(croMagPractice
      ? "Cro-Mag Rally's direct preview needs a Player 1 start marker with Capture the Flag off."
      : "Add a player start marker before previewing the level.");
  }
  return issues.length > 0 ? err([...new Set(issues)].join("\n")) : ok(undefined);
}
