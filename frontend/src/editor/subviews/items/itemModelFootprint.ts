import { Box3, type Group } from "three";
import { Game, type GlobalsInterface } from "@/data/globals/globals";
import type { ResolvedItemModelPreview } from "@/data/items/itemModelPreview";
import { applyItemModelTransform } from "@/editor/threejs/itemModelPresentation";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { Bugdom2LevelType } from "@/editor/utils/levelType";

export interface ItemModelFootprint {
  x: number;
  z: number;
  width: number;
  height: number;
}

const cache = new WeakMap<Group, Map<string, ItemModelFootprint | null>>();
const bugdom2RenderingPresets = new Set([
  "gnome-garden", "sidewalk", "fido", "plumbing", "playroom",
  "closet", "gutter", "garbage", "balsa", "park",
]);

export function getFootprintSourceKey({ request, mapping }: ResolvedItemModelPreview): string {
  const parts = mapping.modelParts;
  if (!parts?.length) {
    return JSON.stringify([request.game, mapping.modelPath, mapping.modelFile, mapping.modelIndex, mapping.groupSize]);
  }
  // Part transforms are relative to the base mapping and can change the assembled geometry.
  return JSON.stringify([
    request.game, mapping.scale, mapping.scaleXZ, mapping.scaleY, mapping.rotationY,
    parts.map((part) => [
      part.modelPath, part.modelFile, part.modelIndex, part.groupSize, part.scale,
      part.scaleXZ, part.scaleY, part.rotationY, part.positionOffset, part.positionAnchor,
    ]),
  ]);
}

export function getItemModelWorldTileSize(
  globals: Pick<GlobalsInterface, "GAME_TYPE" | "TILE_INGAME_SIZE">,
  levelNum: number | undefined,
  metadata?: Readonly<Record<string, string>>,
): number {
  if (globals.GAME_TYPE !== Game.BUGDOM_2) return globals.TILE_INGAME_SIZE;
  const preset = metadata?.["level.rendering"]?.toLowerCase();
  if (preset === "custom") {
    const multiplier = Number(metadata?.["level.renderingTerrainScale"]);
    if (Number.isFinite(multiplier) && multiplier > 0) return 150 * multiplier;
  }
  // Bugdom 2 defaults to 150 world units and scales Balsa by 1.6.
  const balsa = preset && bugdom2RenderingPresets.has(preset)
    ? preset === "balsa"
    : levelNum === Bugdom2LevelType.Kingdom;
  return balsa ? 240 : 150;
}

export function getItemModelFootprint(
  source: Group,
  { mapping, request: { params, levelNum } }: ResolvedItemModelPreview,
  globals: Pick<GlobalsInterface, "GAME_TYPE" | "TILE_SIZE" | "TILE_INGAME_SIZE">,
  metadata?: Readonly<Record<string, string>>,
): ItemModelFootprint | null {
  const ratio = globals.TILE_SIZE / getItemModelWorldTileSize(globals, levelNum, metadata);
  if (!Number.isFinite(ratio) || ratio <= 0) return null;
  const key = JSON.stringify([
    ratio, mapping.scale, mapping.scaleXZ, mapping.scaleY,
    mapping.rotationY, mapping.positionOffset, mapping.yOffset,
    mapping.scaleParam && params[`p${mapping.scaleParam.paramIndex}`],
    mapping.rotationParam && params[`p${mapping.rotationParam.paramIndex}`],
    mapping.scaleParam, mapping.rotationParam,
  ]);
  const saved = cache.get(source) ?? new Map<string, ItemModelFootprint | null>();
  const cached = saved.get(key);
  if (cached !== undefined) return cached;

  const scene = clone(source);
  applyItemModelTransform(scene, mapping, params);
  const bounds = new Box3().setFromObject(scene, true);
  const footprint = {
    x: bounds.min.x * ratio,
    z: bounds.min.z * ratio,
    width: (bounds.max.x - bounds.min.x) * ratio,
    height: (bounds.max.z - bounds.min.z) * ratio,
  };
  const valid = Object.values(footprint).every(Number.isFinite)
    && footprint.width > 0 && footprint.height > 0;
  if (saved.size >= 64) saved.clear();
  saved.set(key, valid ? footprint : null);
  cache.set(source, saved);
  return valid ? footprint : null;
}
