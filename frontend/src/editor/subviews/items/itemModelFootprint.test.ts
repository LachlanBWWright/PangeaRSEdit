import { describe, expect, it } from "vitest";
import { BoxGeometry, Group, Mesh } from "three";
import {
  BillyFrontierGlobals, Bugdom2Globals, BugdomGlobals, CroMagGlobals,
  Game, Nanosaur2Globals, NanosaurGlobals, OttoGlobals,
} from "@/data/globals/globals";
import { DEFAULT_ITEM_MODEL_PARAMS, resolveItemModelPreview, type ResolvedItemModelPreview } from "@/data/items/itemModelPreview";
import { ItemType as Nanosaur2Item } from "@/data/items/nanosaur2ItemType";
import { Bugdom2LevelType } from "@/editor/utils/levelType";
import { getFootprintSourceKey, getItemModelFootprint, getItemModelWorldTileSize } from "./itemModelFootprint";
import { getStandardItemLayout } from "./itemRenderState";

describe("2D item model footprints", () => {
  it.each([
    [OttoGlobals, 225], [BugdomGlobals, 160], [Bugdom2Globals, 150],
    [NanosaurGlobals, 140], [Nanosaur2Globals, 210],
    [CroMagGlobals, 800], [BillyFrontierGlobals, 125],
  ])("converts the XZ bounds to map units for $GAME_NAME", (globals, worldTileSize) => {
    const source = new Group();
    source.add(new Mesh(new BoxGeometry(worldTileSize, 10, worldTileSize * 2)));
    const resolved: ResolvedItemModelPreview = {
      request: { game: globals.GAME_TYPE, kind: "terrainItem", itemType: 0, params: DEFAULT_ITEM_MODEL_PARAMS },
      cacheKey: "test",
      mapping: { modelPath: "models", modelFile: "test.bg3d", modelIndex: 0 },
    };
    expect(getItemModelFootprint(source, resolved, globals)).toEqual({
      x: -globals.TILE_SIZE / 2,
      z: -globals.TILE_SIZE,
      width: globals.TILE_SIZE,
      height: globals.TILE_SIZE * 2,
    });
  });

  it("measures rotated, scaled parts and keeps the drag origin at the item", () => {
    const source = new Group();
    const part = new Mesh(new BoxGeometry(2, 4, 8));
    part.position.x = 1;
    source.add(part);
    const resolved: ResolvedItemModelPreview = {
      request: { game: Game.OTTO_MATIC, kind: "terrainItem", itemType: 0, params: DEFAULT_ITEM_MODEL_PARAMS },
      cacheKey: "test",
      mapping: {
        modelPath: "models", modelFile: "test.bg3d", modelIndex: 0, scale: 2,
        rotationY: Math.PI / 2, positionOffset: [10, 0, 3],
      },
    };
    const footprint = getItemModelFootprint(source, resolved, {
      GAME_TYPE: Game.OTTO_MATIC, TILE_SIZE: 1, TILE_INGAME_SIZE: 1,
    });
    expect(footprint?.width).toBeCloseTo(16);
    expect(footprint?.height).toBeCloseTo(4);
    expect(footprint?.x).toBeCloseTo(2);
    expect(footprint?.z).toBeCloseTo(-1);
    expect(source.scale.toArray()).toEqual([1, 1, 1]);
    const pending = getStandardItemLayout(17, 23, true, undefined);
    const loaded = getStandardItemLayout(17, 23, true, footprint ?? undefined);
    expect(loaded.origin).toEqual(pending.origin);
    expect(loaded.dragOffset).toBe(0);
    expect(getStandardItemLayout(17, 23, false, footprint ?? undefined).dragOffset).toBe(6);
  });

  it("uses Balsa's terrain scale and distinguishes ivy size variants", () => {
    expect(getItemModelWorldTileSize(Bugdom2Globals, Bugdom2LevelType.Kingdom)).toBe(240);
    expect(getItemModelWorldTileSize(Bugdom2Globals, Bugdom2LevelType.Kingdom, {
      "level.rendering": "custom", "level.renderingTerrainScale": "1.2",
    })).toBe(180);
    expect(getItemModelWorldTileSize(Bugdom2Globals, Bugdom2LevelType.Kingdom, {
      "level.rendering": "garden",
    })).toBe(240);
    expect(getItemModelWorldTileSize(Bugdom2Globals, Bugdom2LevelType.Kingdom, {
      "level.rendering": "gnome-garden",
    })).toBe(150);
    const variants = [0, 1].map((p0) =>
      resolveItemModelPreview({
        game: Game.NANOSAUR_2, kind: "terrainItem", itemType: Nanosaur2Item.Ivy,
        levelNum: 2, params: { ...DEFAULT_ITEM_MODEL_PARAMS, p0, p1: 1 },
      }),
    );
    const keys = variants.flatMap((variant) =>
      variant.kind === "resolved" ? [getFootprintSourceKey(variant.value)] : [],
    );
    expect(new Set(keys).size).toBe(2);
  });
});
