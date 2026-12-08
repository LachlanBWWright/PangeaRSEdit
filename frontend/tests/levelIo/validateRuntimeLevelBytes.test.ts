import { readFile } from "node:fs/promises";
import { expect, it } from "vitest";
import { CroMagGlobals, Game, NanosaurGlobals, OttoGlobals } from "@/data/globals/globals";
import { parseLevelBytes } from "@/data/level-io/parseLevelBytes";
import { preparePreviewLevelBytes, serializeMetadataResourceForkBytes } from "@/data/level-io/serializeLevelBytes";
import { validateLevelBytesForGame, validateRuntimeLevelForStage } from "@/data/level-io/levelValidationGate";
import { CroMagLevelType, OttoLevelType } from "@/editor/utils/levelType";

it("reads embedded metadata from actual preview bytes before validating a selected stage", async () => {
  const bytes = Uint8Array.from(await readFile("public/assets/ottoMatic/terrain/Apocalypse.ter.rsrc"));
  const parsed = await parseLevelBytes({ globals: OttoGlobals, levelBytes: bytes.buffer });
  const data = parsed.match(({ levelData }) => levelData, ({ message }) => expect.fail(message));
  data.Meta = { 1000: { name: "Level Metadata", order: 0, obj: {
    schemaVersion: 1, game: "ottomatic", identity: "Apocalypse", properties: { "level.teleporters": "false" },
  } } };
  for (const enabled of [true, false]) {
    const preview = await preparePreviewLevelBytes({
      levelData: data, globals: OttoGlobals, mapImages: [], levelMetadataEnabled: enabled,
    });
    const resource = preview.match(({ rsrcBytes }) => rsrcBytes, ({ message }) => expect.fail(message));
    const result = await validateLevelBytesForGame(Game.OTTO_MATIC, null, resource, {
      levelNumber: OttoLevelType.Apocalypse, purpose: "preview",
    });
    expect(result.isErr() ? result.error : "").toBe(enabled
      ? "Teleporter items are present but this stage will not initialize their destination table. Enable teleporters or remove those items."
      : "");
  }
}, 90_000);

it("validates a real Nanosaur terrain file with its separate Meta resource fork", async () => {
  const data = Uint8Array.from(await readFile("public/assets/nanosaur/terrain/Level1.ter"));
  const companion = serializeMetadataResourceForkBytes({ 1000: { name: "Level Metadata", order: 0, obj: {
    schemaVersion: 1, game: "nanosaur1", identity: "Level 1", properties: { "level.id": "0" },
  } } }, NanosaurGlobals).match((bytes) => bytes, ({ message }) => expect.fail(message));
  const result = await validateLevelBytesForGame(Game.NANOSAUR, data, companion, {
    levelNumber: 0, purpose: "download",
  });
  expect(result.isErr() ? result.error : "").toBe("");
});

it("accepts the published Earth Farm Hard resource for both preview and download", async () => {
  const resource = Uint8Array.from(await readFile("src/data/levelFiles/level1Hard/EarthFarm.ter.rsrc"));
  for (const purpose of ["preview", "download"] satisfies ("preview" | "download")[]) {
    const result = await validateLevelBytesForGame(Game.OTTO_MATIC, null, resource, {
      levelNumber: OttoLevelType.EarthFarm, purpose,
    });
    expect(result.isErr() ? result.error : "").toBe("");
  }
}, 60_000);

it("preserves Capture the Flag starts for Cro-Mag downloads but requires a Practice start for direct preview", async () => {
  const bytes = Uint8Array.from(await readFile("public/assets/croMag/terrain/Battle_Coliseum.ter.rsrc"));
  const parsed = await parseLevelBytes({ globals: CroMagGlobals, levelBytes: bytes.buffer });
  const { levelData } = parsed.match((value) => value, ({ message }) => expect.fail(message));
  const items = levelData.Itms?.[1000] ?? expect.fail("Coliseum has no terrain item resource");
  const start = items.obj.find(({ type, p0 }) => type === 0 && p0 === 0) ?? expect.fail("Coliseum has no Player 1 start");
  const data = { ...levelData, Itms: { 1000: { ...items, obj: [{ ...start, p3: 1 }] } } };
  const levelNumber = CroMagLevelType.Coliseum;
  expect(validateRuntimeLevelForStage(data, Game.CRO_MAG, { levelNumber, purpose: "download" }).isOk()).toBe(true);
  const preview = validateRuntimeLevelForStage(data, Game.CRO_MAG, { levelNumber, purpose: "preview" });
  expect(preview.isErr() && preview.error).toContain("Capture the Flag off");
});
