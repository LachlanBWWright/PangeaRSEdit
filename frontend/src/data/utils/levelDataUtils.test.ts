import {
  isLevelDataLike,
  isRecord,
  validateResourceForkJson,
  sanitizeResourceForkJson,
} from "./levelDataUtils";

describe("type guards and validation helpers", () => {
  it("isRecord returns true for plain objects and false for arrays/null/primitives", () => {
    expect(isRecord({})).toBe(true);
    expect(isRecord({ a: 1 })).toBe(true);
    expect(isRecord([])).toBe(false);
    expect(isRecord(null)).toBe(false);
    expect(isRecord(42)).toBe(false);
    expect(isRecord("str")).toBe(false);
  });

  it("isLevelDataLike returns true for valid LevelData shape", () => {
    const valid = {
      Hedr: {},
      _metadata: {},
      ItCo: {},
      YCrd: {},
      STgd: {},
    };
    expect(isLevelDataLike(valid)).toBe(true);
    // Accepts Layr instead of STgd
    const validLayr = {
      Hedr: {},
      _metadata: {},
      ItCo: {},
      YCrd: {},
      Layr: {},
    };
    expect(isLevelDataLike(validLayr)).toBe(true);
  });

  it("isLevelDataLike returns false for missing required keys", () => {
    expect(isLevelDataLike({})).toBe(false);
    expect(isLevelDataLike({ Hedr: {}, _metadata: {} })).toBe(false);
    expect(
      isLevelDataLike({ Hedr: {}, _metadata: {}, ItCo: {}, YCrd: {} }),
    ).toBe(false);
  });

  it("validateResourceForkJson detects missing obj in resource records", () => {
    const bad = {
      Hedr: { 1000: { name: "Header", order: 0 } },
      _metadata: {},
      ItCo: {},
      YCrd: {},
      STgd: {},
    };
    const res = validateResourceForkJson(bad);
    expect(res.isErr()).toBe(true);
    if (res.isErr()) {
      expect(res.error.badValueType).toBe("missing_obj_or_data");
    }
  });

  it("sanitizeResourceForkJson removes malformed and empty resource sections", () => {
    const input = {
      Hedr: { 1000: { name: "Header", obj: [], order: 0 }, bad: 42 },
      BadType: 123,
      Empty: { 1000: { name: "Empty", obj: [], order: 0 } },
      _metadata: {},
    };
    const sanitized = sanitizeResourceForkJson(input);
    expect("BadType" in sanitized).toBe(false);
    expect("Empty" in sanitized).toBe(false);
    expect("Hedr" in sanitized).toBe(false);
    expect("_metadata" in sanitized).toBe(true);
  });

  it("preserves non-empty data resources for RSRC_FORK roundtrips", () => {
    const input = {
      _metadata: {},
      Timg: {
        1000: {
          name: "Extracted Tile Image Data 32x32/16bit",
          data: "0011",
          order: 0,
        },
      },
    };
    const sanitized = sanitizeResourceForkJson(input);
    expect("Timg" in sanitized).toBe(true);
  });

  it("preserves zero-length raw resources required by blank level validation", () => {
    const input = { ItCo: { 1000: { name: "Item colors", data: "", order: 0 } },
      alis: { 1000: { name: "Aliases", data: "", order: 1 } } };
    expect(sanitizeResourceForkJson(input)).toEqual(input);
  });

  it("preserves object-backed resources like Hedr", () => {
    const input = {
      _metadata: {},
      Hedr: {
        1000: {
          name: "Header",
          obj: { mapWidth: 64, mapHeight: 64 },
          order: 0,
        },
      },
    };
    const sanitized = sanitizeResourceForkJson(input);
    expect("Hedr" in sanitized).toBe(true);
  });
});
import { describe, it, expect } from "vitest";
import { splitLevelData, combineLevelData } from "./levelDataUtils";
import type { LevelData } from "@/python/structSpecs/LevelTypes";

describe("level data utils", () => {
  it("allows combining when optional sections are missing", () => {
    const levelUnknown: unknown = {
      Hedr: {
        1000: {
          name: "Header",
          obj: {
            version: 1,
            numItems: 0,
            mapWidth: 64,
            mapHeight: 64,
            tileSize: 32,
            minY: 0,
            maxY: 255,
            numSplines: 0,
            numFences: 0,
          },
          order: 0,
        },
      },
      // Minimal terrain necessary
      ItCo: {
        1000: { name: "Terrain Items Color Array", data: "", order: 0 },
      },
      YCrd: {
        1000: { name: "Floor&Ceiling Y Coords", obj: [], order: 0 },
      },
      STgd: {
        1000: { name: "SuperTile Grid", obj: [], order: 0 },
      },
      _metadata: { file_attributes: 0, junk1: 0, junk2: 0 },
      Atrb: { 1000: { name: "Tile Attribute Data", obj: [], order: 0 } },
    };

    function assertIsLevel(x: unknown): asserts x is LevelData {
      if (typeof x !== "object" || x === null || !("Hedr" in x)) {
        expect.fail("Value is not a LevelData");
      }
    }

    assertIsLevel(levelUnknown);
    const level: LevelData = levelUnknown;
    const atomic = splitLevelData(level);
    // Intentionally missing item/fence/spline/liquid
    expect(atomic.itemData).toBeNull();
    expect(atomic.fenceData).toBeNull();

    // Combine directly without injecting empty defaults; optional sections may be missing
    const combined = combineLevelData(atomic);
    expect(combined.isOk()).toBe(true);
  });

  it("preserves checkpoints and extra terrain resources across repeated combines", () => {
    const checkpoint = {
      unused: 0,
      infoBits: 3,
      x1: 10,
      x2: 20,
      z1: 30,
      z2: 40,
    };
    const level: LevelData = {
      Hedr: {
        1000: {
          name: "Header",
          order: 0,
          obj: {
            version: 1,
            numItems: 0,
            mapWidth: 1,
            mapHeight: 1,
            tileSize: 16,
            minY: 0,
            maxY: 0,
            numSplines: 0,
            numFences: 0,
            numTilePages: 0,
            numTiles: 0,
            numUniqueSupertiles: 0,
            numWaterPatches: 0,
            numCheckpoints: 1,
          },
        },
      },
      ItCo: {
        1000: { name: "Terrain Items Color Array", data: "", order: 0 },
      },
      YCrd: {
        1000: {
          name: "Floor&Ceiling Y Coords",
          obj: [0, 0, 0, 0],
          order: 0,
        },
      },
      STgd: { 1000: { name: "SuperTile Grid", obj: [], order: 0 } },
      Atrb: { 1000: { name: "Tile Attribute Data", obj: [], order: 0 } },
      alis: {},
      CkPt: {
        1000: {
          name: "Checkpoint List",
          obj: [checkpoint],
          order: 0,
        },
      },
      _metadata: { file_attributes: 0, junk1: 0, junk2: 0 },
    };
    const splitMatrix = { 1000: { name: "Split mode matrix", data: "00", order: 0 } };
    const withSplitMatrix = { ...level, Splt: splitMatrix };
    const atomic = splitLevelData(withSplitMatrix);
    expect(atomic.terrainData?.CkPt?.[1000].obj).toEqual([checkpoint]);

    const combined = combineLevelData(atomic);
    expect(combined.isOk() && combined.value.CkPt?.[1000].obj).toEqual([
      checkpoint,
    ]);
    expect(combined.unwrapOr(null)).toMatchObject({ Splt: splitMatrix });
    expect(combineLevelData(atomic).unwrapOr(null)).toMatchObject({ Splt: splitMatrix });
  });

  it("validateResourceForkJson detects malformed types", async () => {
    const good = {
      _metadata: { file_attributes: 0, junk1: 0, junk2: 0 },
      Hedr: { 1000: { name: "Header", obj: {}, order: 0 } },
      Atrb: { 1000: { name: "Tile Attribute Data", obj: [], order: 0 } },
    };
    const { validateResourceForkJson } = await import("./levelDataUtils");
    expect(validateResourceForkJson(good).isOk()).toBe(true);

    const bad = {
      _metadata: { file_attributes: 0, junk1: 0, junk2: 0 },
      Hedr: "not-an-object",
    };
    const badUnknown: unknown = bad;
    function assertIsRecord(x: unknown): asserts x is Record<string, unknown> {
      if (typeof x !== "object" || x === null) {
        expect.fail("Value is not a record");
      }
    }
    assertIsRecord(badUnknown);
    const res = validateResourceForkJson(badUnknown);
    expect(res.isErr()).toBe(true);
    if (res.isErr()) {
      expect(res.error.badKey).toBe("Hedr");
    }
  });
});
