import { expect, it } from "vitest";
import { Game } from "@/data/globals/globals";
import { ItemType } from "@/data/items/ottoItemType";
import { SplineItemType } from "@/data/splines/ottoSplineItemType";
import { ItemType as NanosaurItem } from "@/data/items/nanosaurItemType";
import { ItemType as Nanosaur2Item } from "@/data/items/nanosaur2ItemType";
import { validateLevelPlayability } from "./levelPlayability";

function item(type: number, p0 = 0, p1 = 0, p2 = 0, p3 = 0) {
  return { type, p0, p1, p2, p3 };
}

function level(items: ReturnType<typeof item>[], splineItems: ReturnType<typeof item>[] = []) {
  return { Itms: { 1000: { obj: items } }, SpIt: { 1000: { obj: splineItems } } };
}

it("reports the missing start, destination, zipline end and magnet target together", () => {
  const result = validateLevelPlayability(level([
    item(ItemType.Teleporter, 0, 2),
    item(ItemType.ZipLinePost, 14),
    item(ItemType.PowerupPod, 6, 0, 4),
  ]), Game.OTTO_MATIC, true);
  expect(result.isErr() ? result.error : "").toMatch(/player start[\s\S]*destination[\s\S]*Zipline 14[\s\S]*Magnet Monster/);
});

it("accepts linked Otto items including native nonzero aliases for zipline ends", () => {
  expect(validateLevelPlayability(level([
    item(0),
    item(ItemType.Teleporter, 0, 2),
    item(ItemType.Teleporter, 2, 0),
    item(ItemType.ZipLinePost, 14),
    item(ItemType.ZipLinePost, 14, 255),
    item(ItemType.PowerupPod, 6, 0, 4),
  ], [item(SplineItemType.MagnetMonster, 4)]), Game.OTTO_MATIC, true).isOk()).toBe(true);
});

it("supports Billy spline starts and Mighty Mike's exact destination role", () => {
  expect(validateLevelPlayability(level([], [item(0)]), Game.BILLY_FRONTIER, true).isOk()).toBe(true);
  expect(validateLevelPlayability(level([item(17, 2, 8)]), Game.MIGHTY_MIKE, false).isErr()).toBe(true);
  expect(validateLevelPlayability(level([item(17, 2, 8), item(17, 1, 8)]), Game.MIGHTY_MIKE, false).isOk()).toBe(true);
});

it("checks player slots separately and preserves Cro-Mag's mode-specific starts", () => {
  expect(validateLevelPlayability(level([item(0, 1)]), Game.NANOSAUR_2, true).isErr()).toBe(true);
  expect(validateLevelPlayability(level([item(0), item(0)]), Game.NANOSAUR_2, true).isErr()).toBe(true);
  expect(validateLevelPlayability(level([item(0), item(0, 0, 0, 0, 1)]), Game.CRO_MAG, true).isOk()).toBe(true);
  expect(validateLevelPlayability(level([item(29)]), Game.MIGHTY_MIKE, true).isOk()).toBe(true);
});

it("requires the regular Cro-Mag start for the direct Practice preview", () => {
  const captureOnly = level([item(0, 0, 0, 0, 1)]);
  expect(validateLevelPlayability(captureOnly, Game.CRO_MAG, true).isOk()).toBe(true);
  const preview = validateLevelPlayability(captureOnly, Game.CRO_MAG, true, true, "direct-preview");
  expect(preview.isErr() && preview.error).toContain("with Capture the Flag off");
  expect(validateLevelPlayability(level([item(0)]), Game.CRO_MAG, true, true, "direct-preview").isOk()).toBe(true);
});

it("counts Nanosaur 2 eggs within the runtime's unsigned byte limit per color", () => {
  const eggs = Array.from({ length: 255 }, () => item(Nanosaur2Item.Egg, 2));
  expect(validateLevelPlayability(level([...eggs, item(Nanosaur2Item.Egg, 3)]), Game.NANOSAUR_2, false).isOk()).toBe(true);
  const overflow = validateLevelPlayability(level([...eggs, item(Nanosaur2Item.Egg, 2)]), Game.NANOSAUR_2, false);
  expect(overflow.isErr() && overflow.error).toContain("color 2 has 256 eggs");
});

it("checks bumper car IDs within each area and rejects gaps in power post numbering", () => {
  const result = validateLevelPlayability(level([
    item(ItemType.BumperCar, 2, 0),
    item(ItemType.BumperCar, 2, 0),
    item(ItemType.BumperCar, 2, 1),
    item(ItemType.BumperCarGate, 0, 3),
    item(ItemType.BumperCarPowerPost, 1, 0),
  ]), Game.OTTO_MATIC, false);
  expect(result.isErr() ? result.error.split("\n") : []).toEqual([
    "Bumper car area 0 has duplicate car ID 2.",
    "Bumper car item uses area 3. Use an area from 0 to 2.",
    "Number the power posts in bumper car area 0 consecutively from 0, without duplicates.",
  ]);
});

it("checks Nanosaur portal numbering and Nanosaur 2 egg colors", () => {
  const portal = NanosaurItem.TimePortal;
  expect(validateLevelPlayability(level([item(portal, 1), item(portal, 0)]), Game.NANOSAUR, false).isOk()).toBe(true);
  expect(validateLevelPlayability(level([item(portal, 1), item(portal, 1)]), Game.NANOSAUR, false).isErr()).toBe(true);
  expect(validateLevelPlayability(level([item(portal, 8)]), Game.NANOSAUR, false).isErr()).toBe(true);
  expect(validateLevelPlayability(level([item(Nanosaur2Item.Egg, 4)]), Game.NANOSAUR_2, false).isOk()).toBe(true);
  expect(validateLevelPlayability(level([item(Nanosaur2Item.Egg, 5)]), Game.NANOSAUR_2, false).isErr()).toBe(true);
});

it("checks Cro-Mag's checkpoint capacity and zero-length lines", () => {
  const checkpoint = { x1: 1, z1: 1, x2: 2, z2: 2 };
  const data = { ...level([item(0)]), CkPt: { 1000: { obj: Array.from({ length: 100 }, () => checkpoint) } } };
  expect(validateLevelPlayability(data, Game.CRO_MAG, true).isOk()).toBe(true);
  data.CkPt[1000].obj.push({ ...checkpoint, x2: 1, z2: 1 });
  const result = validateLevelPlayability(data, Game.CRO_MAG, true);
  expect(result.isErr() ? result.error : "").toContain("checkpoint 101 needs two distinct endpoints");
  expect(result.isErr() ? result.error : "").toContain("at most 100 checkpoints");
});

it("ignores orphan spline starts and reports truncated spline item lists", () => {
  const data = {
    ...level([], [item(0)]),
    Spln: { 1000: { obj: [] } },
  };
  expect(validateLevelPlayability(data, Game.BILLY_FRONTIER, true).isErr()).toBe(true);
  const truncated = { ...data, Spln: { 1000: { obj: [{ numItems: 2 }] } } };
  const result = validateLevelPlayability(truncated, Game.BILLY_FRONTIER, true);
  expect(result.isErr() ? result.error : "").toContain("Spline 1 declares 2 items");
});
