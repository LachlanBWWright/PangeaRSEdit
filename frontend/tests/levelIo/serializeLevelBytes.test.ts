import { describe, expect, it } from "vitest";
import {
  BugdomGlobals,
  DataType,
  Game,
  NanosaurGlobals,
  OttoGlobals,
} from "@/data/globals/globals";
import {
  preparePreviewLevelBytes,
  serializeLevelDownloadBytes,
} from "@/data/level-io/serializeLevelBytes";
import { parseMetadataResourceFork } from "@/editor/subviews/metadata/metadataResource";
import { validateLevelPlayability } from "@/validation/levelPlayability";
import { ItemType as OttoItem } from "@/data/items/ottoItemType";

function minimalLevelData(): Record<string, unknown> {
  return {
    Hedr: { 1000: { name: "Header", obj: {}, order: 0 } },
    _metadata: {},
    ItCo: {},
    YCrd: {},
    STgd: {},
  };
}

function tileImage(width = 32, height = 32): {
  width: number;
  height: number;
  rgbaBytes: ArrayBuffer;
} {
  return {
    width,
    height,
    rgbaBytes: new ArrayBuffer(width * height * 4),
  };
}

describe("level byte serialization boundaries", () => {
  it("rejects invalid level data before cloning or serialization", async () => {
    const serialized = await serializeLevelDownloadBytes({
      levelData: { notALevel: true },
      globals: OttoGlobals,
      fileName: "broken",
      mapImages: [],
    });
    const preview = await preparePreviewLevelBytes({
      levelData: null,
      globals: OttoGlobals,
      mapImages: [],
    });

    expect(serialized.isErr()).toBe(true);
    if (serialized.isErr()) {
      expect(serialized.error.code).toBe("serialize.failed");
    }
    expect(preview.isErr()).toBe(true);
    if (preview.isErr()) {
      expect(preview.error.code).toBe("preview.failed");
    }
  });

  it("reports missing original Nanosaur data instead of producing a partial file", async () => {
    const result = await serializeLevelDownloadBytes({
      levelData: minimalLevelData(),
      globals: NanosaurGlobals,
      fileName: "Level1",
      mapImages: [],
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("serialize.failed");
      expect(result.error.message).toContain("Missing original raw Nanosaur 1 data");
    }
  });

  it("validates Nanosaur tile dimensions before writing a .trt file", async () => {
    const result = await serializeLevelDownloadBytes({
      levelData: minimalLevelData(),
      globals: { ...NanosaurGlobals, GAME_TYPE: Game.BUGDOM },
      fileName: "Level1",
      mapImages: [tileImage(16, 16)],
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("serialize.failed");
      expect(result.error.message).toContain("must be 32x32");
    }
  });

  it("validates resource-fork map images before invoking the resource serializer", async () => {
    const result = await serializeLevelDownloadBytes({
      levelData: minimalLevelData(),
      globals: BugdomGlobals,
      fileName: "level",
      mapImages: [tileImage(1, 1)],
    });

    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value[0]?.extension).toBe(".ter.rsrc");
    }
  });

  it("strips embedded Meta resources when metadata is disabled", async () => {
    const metadataLevel = {
      ...minimalLevelData(),
      Meta: {
        1000: {
          name: "Level Metadata",
          obj: {
            schemaVersion: 1,
            game: "ottomatic",
            identity: "Earth Farm",
            properties: { "level.gravity": "-30" },
          },
          order: 0,
        },
      },
    };
    const withMetadataDisabled = await serializeLevelDownloadBytes({
      levelData: metadataLevel,
      globals: BugdomGlobals,
      fileName: "level",
      mapImages: [],
      levelMetadataEnabled: false,
    });
    const withoutMetadata = await serializeLevelDownloadBytes({
      levelData: minimalLevelData(),
      globals: BugdomGlobals,
      fileName: "level",
      mapImages: [],
      levelMetadataEnabled: false,
    });

    expect(withMetadataDisabled.isOk()).toBe(true);
    expect(withoutMetadata.isOk()).toBe(true);
    if (withMetadataDisabled.isOk() && withoutMetadata.isOk()) {
      expect(withMetadataDisabled.value[0]?.bytes).toEqual(withoutMetadata.value[0]?.bytes);
    }
  });

  it("validates inactive zipline pairing the same way as the serialized preview metadata", async () => {
    const data = {
      ...minimalLevelData(),
      Itms: { 1000: { name: "Terrain Items List", order: 0, obj: [
        { x: 1, z: 1, type: OttoItem.ZipLinePost, flags: 0, p0: 0, p1: 0, p2: 0, p3: 0 },
      ] } },
      Meta: { 1000: { name: "Level Metadata", order: 0, obj: {
        schemaVersion: 1, game: "ottomatic", identity: "Apocalypse",
        properties: { "level.zipLines": "false" },
      } } },
    };
    for (const enabled of [true, false]) {
      const preview = await preparePreviewLevelBytes({
        levelData: data, globals: OttoGlobals, mapImages: [], levelMetadataEnabled: enabled,
      });
      const bytes = preview.match(({ rsrcBytes }) => rsrcBytes, ({ message }) => expect.fail(message));
      if (!bytes) expect.fail("Expected preview resource bytes");
      const decoded = await parseMetadataResourceFork(Uint8Array.from(bytes).buffer, OttoGlobals.STRUCT_SPECS);
      expect(decoded.isOk()).toBe(enabled);
      if (decoded.isOk()) expect(decoded.value?.properties["level.zipLines"]).toBe("false");
      expect(validateLevelPlayability(data, Game.OTTO_MATIC, false, enabled).isOk()).toBe(enabled);
    }
  });

  it("reports unsupported image serialization errors from preview generation", async () => {
    const globals = {
      ...OttoGlobals,
      DATA_TYPE: DataType.STANDARD,
    };
    const result = await preparePreviewLevelBytes({
      levelData: minimalLevelData(),
      globals,
      mapImages: [tileImage(1, 1)],
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.code).toBe("preview.failed");
    }
  });
});
