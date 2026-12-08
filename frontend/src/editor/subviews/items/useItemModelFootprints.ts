import { useEffect, useMemo } from "react";
import type { GlobalsInterface } from "@/data/globals/globals";
import { resolveItemModelPreview, type ResolvedItemModelPreview } from "@/data/items/itemModelPreview";
import { getLiquidPatchStyle } from "@/data/items/liquidPatchItems";
import type { TerrainItem } from "@/python/structSpecs/LevelTypes";
import { useItemModelCache } from "@/editor/threejs/hooks/useItemModelCache";
import { getFootprintSourceKey, getItemModelFootprint, type ItemModelFootprint } from "./itemModelFootprint";

interface FootprintRequest {
  model: ResolvedItemModelPreview;
  sourceKey: string;
}

function resolveFootprints(
  items: readonly TerrainItem[],
  indices: readonly number[],
  globals: GlobalsInterface,
  levelNum: number | undefined,
) {
  const resolved = new Map<number, FootprintRequest>();
  for (const index of indices) {
    const item = items[index];
    if (!item || getLiquidPatchStyle(globals, item.type)) continue;
    const { type, flags, p0, p1, p2, p3 } = item;
    const model = resolveItemModelPreview({
      game: globals.GAME_TYPE, itemType: type, kind: "terrainItem", levelNum, flags,
      params: { p0, p1, p2, p3 },
    });
    if (model.kind === "resolved") {
      resolved.set(index, { model: model.value, sourceKey: getFootprintSourceKey(model.value) });
    }
  }
  return resolved;
}

export function useItemModelFootprints(
  enabled: boolean,
  items: readonly TerrainItem[] | undefined,
  indices: readonly number[],
  globals: GlobalsInterface,
  levelNum: number | undefined,
  metadata?: Readonly<Record<string, string>>,
) {
  const { modelCache, loadModel } = useItemModelCache(globals.GAME_TYPE);
  const resolved = useMemo(
    () => enabled && items ? resolveFootprints(items, indices, globals, levelNum) : undefined,
    [enabled, globals, indices, items, levelNum],
  );
  useEffect(() => {
    if (!resolved) return;
    const requested = new Set<string>();
    for (const { model: { request }, sourceKey } of resolved.values()) {
      if (requested.has(sourceKey)) continue;
      requested.add(sourceKey);
      void loadModel(request.itemType, request.params, request.levelNum, request.kind, request.flags, sourceKey);
    }
  }, [loadModel, resolved]);

  return useMemo(() => {
    const footprints = new Map<number, ItemModelFootprint>();
    if (!resolved) return footprints;
    for (const [index, { model, sourceKey }] of resolved) {
      const scene = modelCache.get(sourceKey)?.gltf;
      if (!scene) continue;
      const bounds = getItemModelFootprint(scene, model, globals, metadata);
      if (bounds) footprints.set(index, bounds);
    }
    return footprints;
  }, [globals, metadata, modelCache, resolved]);
}
