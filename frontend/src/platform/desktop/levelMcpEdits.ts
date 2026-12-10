import { z } from "zod";
import { err, ok, ResultAsync, type Result } from "neverthrow";
import { levelAuthoring } from "@pangea/desktop-contracts";
import { Game } from "@/data/globals/globals";
import { createBlankFenceData, createBlankItemData, createBlankLiquidData, createBlankSplineData } from "@/data/levelTemplates/blankLevelGenerator";
import { getLevelRequirements } from "@/data/levelTemplates/levelRequirements";
import {
  compileScriptWorkspace, moveCustomPlacement, placeCustomObject, removeCustomPlacement,
  scriptCustomObjectDefinitionSchema, scriptLevelStateSchema, updateCustomObjectDefinition, upsertScriptSourceFile,
} from "@/editor/subviews/scripts/scriptWorkspaceState";
import { canFinalizeCreation, finalizeFenceFromPoints, finalizeSplineFromPoints, finalizeWaterFromPoints } from "@/editor/creation/pendingCreationState";
import type { LevelProjectInput } from "./projectBuild";

type EditResult = Result<LevelProjectInput, string>;
type Heights = z.output<typeof levelAuthoring.edit_terrain_heights>["vertices"];
type NativeItemEdit = z.output<typeof levelAuthoring.edit_native_item>;

export function editTerrainHeights(input: LevelProjectInput, vertices: Heights): EditResult {
  const terrain = input.data.terrainData;
  if (!terrain || input.globals.GAME_TYPE === Game.MIGHTY_MIKE) return err("This level does not have editable floor heights.");
  const resource = terrain.YCrd[1000];
  const heights = [...resource.obj];
  for (const { index, height } of vertices) {
    if (index >= heights.length || (input.globals.GAME_TYPE === Game.NANOSAUR && !Number.isInteger(height))) {
      return err(`Invalid height or vertex index ${index}.`);
    }
    heights[index] = height;
  }
  return ok({ ...input, data: { ...input.data,
    terrainData: { ...terrain, YCrd: { ...terrain.YCrd, 1000: { ...resource, obj: heights } } },
  } });
}

export function editNativeItem(input: LevelProjectInput, args: NativeItemEdit): EditResult {
  if (input.globals.GAME_TYPE === Game.MIGHTY_MIKE) return err("This level does not use native terrain items.");
  const itemData = input.data.itemData ?? createBlankItemData();
  const resource = itemData.Itms[1000];
  const items = [...resource.obj];
  const bindings = input.workspace.levels[input.workspace.context.levelKey];
  if (args.index !== undefined && bindings && (bindings.terrainBindings.length || bindings.terrainReplacements.length)) {
    return err("Remove terrain item script bindings before replacing or deleting indexed items.");
  }
  if (args.index !== undefined && args.index >= items.length) return err("Native item index is out of bounds.");
  if (args.index === undefined) {
    if (!args.item) return err("Specify the index of the item to remove.");
    items.push(args.item);
  } else if (args.item) items[args.index] = args.item;
  else items.splice(args.index, 1);
  return ok({ ...input, data: { ...input.data, itemData: { Itms: { 1000: { ...resource, obj: items } } } } });
}

export function editLuaSource(input: LevelProjectInput, path: string, source: string): EditResult {
  const existing = Object.hasOwn(input.workspace.sourceFiles, path) ? input.workspace.sourceFiles[path] : undefined;
  if (existing?.role === "generated-entry") {
    return err("Choose a user-authored Lua source path.");
  }
  return ok({ ...input, workspace: upsertScriptSourceFile(input.workspace, path, source) });
}

export function defineCustomObject(input: LevelProjectInput, value: unknown): EditResult {
  const parsed = scriptCustomObjectDefinitionSchema.safeParse(value);
  if (!parsed.success) return err(z.prettifyError(parsed.error));
  const definition = parsed.data;
  if (!Object.hasOwn(input.workspace.sourceFiles, definition.sourceFilePath)) return err("Create the object's Lua source file first.");
  const current = input.workspace;
  const workspace = current.customObjects.some((entry) => entry.id === definition.id)
    ? updateCustomObjectDefinition(current, definition)
    : { ...current, customObjects: [...current.customObjects, definition] };
  return compileScriptWorkspace(workspace).map((compiled) => ({ ...input, workspace: compiled }));
}

export function placeProjectObject(input: LevelProjectInput, args: z.output<typeof levelAuthoring.place_custom_object>): EditResult {
  if (!input.workspace.customObjects.some((entry) => entry.id === args.objectId)) return err("Unknown custom object ID.");
  return ok({ ...input, workspace: placeCustomObject(input.workspace, args.objectId, args.label, args.position) });
}

export function removeProjectObject(input: LevelProjectInput, id: string): EditResult {
  const placements = input.workspace.levels[input.workspace.context.levelKey]?.customPlacements;
  if (!placements?.some((entry) => entry.id === id)) return err("Unknown custom object placement ID.");
  return ok({ ...input, workspace: removeCustomPlacement(input.workspace, id) });
}

export function moveProjectObject(input: LevelProjectInput, args: z.output<typeof levelAuthoring.move_custom_object_placement>): EditResult {
  const placements = input.workspace.levels[input.workspace.context.levelKey]?.customPlacements;
  if (!placements?.some((entry) => entry.id === args.placementId)) return err("Unknown custom object placement ID.");
  return ok({ ...input, workspace: moveCustomPlacement(input.workspace, args.placementId, args.position) });
}

export async function replaceLevelTexture(input: LevelProjectInput, args: z.output<typeof levelAuthoring.replace_level_texture>): Promise<EditResult> {
  const original = input.mapImages[args.index];
  if (!original) return err("Texture index is out of bounds.");
  const bytes = Uint8Array.from(atob(args.png), (character) => character.charCodeAt(0));
  const signature = [137, 80, 78, 71, 13, 10, 26, 10];
  if (bytes.byteLength < 33 || signature.some((value, index) => bytes[index] !== value))
    return err("Provide a PNG texture.");
  const header = new DataView(bytes.buffer);
  if (header.getUint32(12) !== 0x49484452 || header.getUint32(16) !== original.width || header.getUint32(20) !== original.height)
    return err(`Texture must be ${original.width} by ${original.height} pixels.`);
  const image = await ResultAsync.fromPromise(createImageBitmap(new Blob([bytes], { type: "image/png" })), () => "Cannot decode the PNG texture.");
  if (image.isErr()) return err(image.error);
  const canvas = document.createElement("canvas");
  canvas.width = original.width;
  canvas.height = original.height;
  const context = canvas.getContext("2d");
  if (!context) {
    image.value.close();
    return err("Cannot allocate a texture canvas.");
  }
  context.drawImage(image.value, 0, 0);
  image.value.close();
  const mapImages = [...input.mapImages];
  mapImages[args.index] = canvas;
  return ok({ ...input, mapImages });
}

export function replaceLevelBindings(input: LevelProjectInput, value: unknown): EditResult {
  const parsed = scriptLevelStateSchema.safeParse(value);
  if (!parsed.success) return err(z.prettifyError(parsed.error));
  const workspace = input.workspace;
  const key = workspace.context.levelKey;
  if (parsed.data.customPlacements.some((entry) => entry.levelKey !== key
    || !workspace.customObjects.some((object) => object.id === entry.objectId)))
    return err("Custom placements must reference this level and an existing custom object.");
  return compileScriptWorkspace({ ...workspace, levels: { ...workspace.levels, [key]: parsed.data } })
    .map((compiled) => ({ ...input, workspace: compiled }));
}

export function addLevelGeometry(input: LevelProjectInput, { kind, points }: z.output<typeof levelAuthoring.add_level_geometry>): EditResult {
  const { globals, data } = input;
  const requirements = getLevelRequirements(globals.GAME_TYPE);
  if (!canFinalizeCreation(kind, points, globals)) return err("This geometry requires a different number of points.");
  if (kind === "fence" && requirements.supportsFences) {
    const fenceData = data.fenceData ? structuredClone(data.fenceData) : createBlankFenceData();
    finalizeFenceFromPoints(fenceData, points);
    return ok({ ...input, data: { ...data, fenceData } });
  }
  if (kind === "water" && requirements.supportsWater) {
    if (points.length > globals.LIQD_NUBS) return err("This game cannot store that many vertices in one water polygon.");
    const liquidData = data.liquidData ? structuredClone(data.liquidData) : createBlankLiquidData();
    finalizeWaterFromPoints(liquidData, points, globals);
    return ok({ ...input, data: { ...data, liquidData } });
  }
  if (kind === "spline" && requirements.supportsSplines) {
    const splineData = data.splineData ? structuredClone(data.splineData) : createBlankSplineData();
    finalizeSplineFromPoints(splineData, points, globals);
    return ok({ ...input, data: { ...data, splineData } });
  }
  return err("This level does not support the requested geometry.");
}
