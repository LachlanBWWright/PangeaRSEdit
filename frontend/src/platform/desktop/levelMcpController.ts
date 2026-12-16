import type { Store } from "jotai/vanilla/store";
import { z } from "zod";
import { err, ok, type Result } from "neverthrow";
import { levelAuthoring, levelAuthoringRequest, projectSnapshotSchema, type DesktopBridge, type ProjectSnapshot } from "@pangea/desktop-contracts";
import { desktopRequest } from "./client";
import { desktopProjectAtom, desktopProjectDirtyAtom } from "./projectState";
import { changeProjectLevel } from "./projectManagement";
import { createAgentLevel, loadSavedLevel, playtestAgentLevel, saveAgentLevel, saveAgentLevelScripts } from "./levelMcpProject";
import {
  addLevelGeometry, defineCustomObject, editLuaSource, editNativeItem, editTerrainHeights,
  moveProjectObject, placeProjectObject, removeProjectObject, replaceLevelBindings, replaceLevelTexture,
} from "./levelMcpEdits";
import { deleteCustomObjectDefinition, listLevelGeometry, removeLevelGeometry } from "./levelMcpGeometry";
import { prepareNativeTest } from "./projectTest";
import type { LevelProjectInput } from "./projectBuild";
import { DESKTOP_GAMES } from "./games";
import { getDefaultDimensions, getLevelRequirements } from "@/data/levelTemplates";
import { GAME_PORT_CONFIGS, getLevelIndex } from "@/editor/utils/gamePortConfig";
import { scriptCustomObjectDefinitionSchema, scriptLevelStateSchema } from "@/editor/subviews/scripts/scriptWorkspaceState";
import { listScriptAudio, setScriptAudio } from "@/editor/subviews/scripts/scriptAudioAssets";

type Reply = Promise<Result<unknown, string>>;
type Edit = (input: LevelProjectInput) => Result<LevelProjectInput, string> | Promise<Result<LevelProjectInput, string>>;
type Request = z.output<typeof levelAuthoringRequest>;

export function subscribeLevelAuthoring(bridge: DesktopBridge, store: Store) {
  return bridge.onLevelAuthoring?.((value) => {
    const request = levelAuthoringRequest.safeParse(value);
    if (!request.success) return;
    void handleLevelAuthoring(store, request.data).then((result) => {
      bridge.replyLevelAuthoring?.({ id: request.data.id, result: result.isOk()
        ? { ok: true, value: result.value } : { ok: false, error: { code: "authoring", message: result.error } },
      });
    });
  });
}

async function handleLevelAuthoring(store: Store, request: Request): Reply {
  const check = z.object({ revision: z.string() }).safeParse(request.args);
  if (!check.success) return err("Supply the revision from inspect_project.");
  const snapshot = await desktopRequest({ operation: "project.inspect" }, projectSnapshotSchema);
  if (snapshot.isErr()) return err(snapshot.error.message);
  const project = snapshot.value;
  if (store.get(desktopProjectAtom)?.folder !== project.folder) return err("Wait for the open project to finish loading.");
  if (project.revision !== check.data.revision) return err("The project changed. Inspect it again and retry with its current revision.");

  const readOnly = ["describe_level_authoring", "inspect_level", "read_terrain_heights", "list_native_items", "read_level_texture",
    "read_lua_source", "validate_level", "list_level_geometry"];
  if (!readOnly.includes(request.name) && store.get(desktopProjectDirtyAtom))
    return err("Save or discard editor changes before editing or playtesting through MCP.");
  if (request.name === "describe_level_authoring") return describe(project);
  if (request.name === "create_level") return parseArgs(levelAuthoring.create_level, request.args, (args) => createAgentLevel(project, args));
  if (request.name === "manage_level") {
    return parseArgs(levelAuthoring.manage_level, request.args, (args) =>
      changeProjectLevel(project, args.levelId, args.action, args.name ?? "", true));
  }

  const target = z.object({ levelId: z.string() }).safeParse(request.args);
  if (!target.success) return err("Supply a saved level ID.");
  const id = target.data.levelId;
  const loaded = await loadSavedLevel(project, id);
  if (loaded.isErr()) return err(loaded.error);
  const current = await desktopRequest({ operation: "project.inspect" }, projectSnapshotSchema);
  if (current.isErr() || current.value.revision !== project.revision || current.value.folder !== project.folder)
    return err("The project changed while reading the level. Inspect it and retry.");
  const input = loaded.value;
  const edit = (apply: Edit) => saveEdit(store, project, id, input, apply);
  switch (request.name) {
    case "inspect_level": return ok(inspect(input));
    case "read_terrain_heights": return parseArgs(levelAuthoring.read_terrain_heights, request.args, async ({ offset, count }) => {
      const heights = input.data.terrainData?.YCrd[1000].obj ?? [];
      return ok({ offset, total: heights.length, heights: heights.slice(offset, offset + count) });
    });
    case "list_native_items": return parseArgs(levelAuthoring.list_native_items, request.args, async ({ offset, count }) => {
      const items = input.data.itemData?.Itms[1000].obj ?? [];
      return ok({ offset, total: items.length, items: items.slice(offset, offset + count) });
    });
    case "read_level_texture": return parseArgs(levelAuthoring.read_level_texture, request.args, async ({ index }) => {
      const image = input.mapImages[index];
      if (!image) return err("Texture index is out of bounds.");
      return ok({ width: image.width, height: image.height, png: image.toDataURL("image/png").replace(/^data:image\/png;base64,/, "") });
    });
    case "replace_level_texture": return parseArgs(levelAuthoring.replace_level_texture, request.args, (args) => edit((level) => replaceLevelTexture(level, args)));
    case "read_lua_source": return parseArgs(levelAuthoring.read_lua_source, request.args, async ({ path }) => {
      const file = Object.hasOwn(input.workspace.sourceFiles, path) ? input.workspace.sourceFiles[path] : undefined;
      return file ? ok(file) : err("No Lua source exists at that workspace path.");
    });
    case "validate_level": return (await prepareNativeTest(input)).map(() => ({ valid: true }));
    case "list_level_geometry": return parseArgs(levelAuthoring.list_level_geometry, request.args, async ({ kind, offset, count }) =>
      ok(listLevelGeometry(input, kind, offset, count)));
    case "add_level_geometry": return parseArgs(levelAuthoring.add_level_geometry, request.args, (args) => edit((level) => addLevelGeometry(level, args)));
    case "remove_level_geometry": return parseArgs(levelAuthoring.remove_level_geometry, request.args, ({ kind, index }) =>
      edit((level) => removeLevelGeometry(level, kind, index)));
    case "delete_custom_object_definition": return parseArgs(levelAuthoring.delete_custom_object_definition, request.args, ({ objectId }) =>
      edit((level) => deleteCustomObjectDefinition(level, objectId)));
    case "replace_level_script_bindings": return parseArgs(levelAuthoring.replace_level_script_bindings, request.args, ({ bindings }) => edit((level) => replaceLevelBindings(level, bindings)));
    case "edit_terrain_heights": return parseArgs(levelAuthoring.edit_terrain_heights, request.args, ({ vertices }) => edit((level) => editTerrainHeights(level, vertices)));
    case "edit_native_item": return parseArgs(levelAuthoring.edit_native_item, request.args, (args) => edit((level) => editNativeItem(level, args)));
    case "edit_lua_source": return parseArgs(levelAuthoring.edit_lua_source, request.args, ({ path, source }) => edit((level) => editLuaSource(level, path, source)));
    case "import_script_audio": return parseArgs(levelAuthoring.import_script_audio, request.args, ({ id, wav }) => edit((level) => {
      const bytes = Uint8Array.from(atob(wav), (character) => character.charCodeAt(0));
      return setScriptAudio(level.workspace, id, bytes).map((workspace) => ({ ...level, workspace }));
    }));
    case "define_custom_object": return parseArgs(levelAuthoring.define_custom_object, request.args, ({ definition }) => edit((level) => defineCustomObject(level, definition)));
    case "place_custom_object": return parseArgs(levelAuthoring.place_custom_object, request.args, (args) => edit((level) => placeProjectObject(level, args)));
    case "move_custom_object_placement": return parseArgs(levelAuthoring.move_custom_object_placement, request.args, (args) => edit((level) => moveProjectObject(level, args)));
    case "remove_custom_object_placement": return parseArgs(levelAuthoring.remove_custom_object_placement, request.args, ({ placementId }) => edit((level) => removeProjectObject(level, placementId)));
    case "playtest_level": return playtestAgentLevel(project, id, input);
    default: return err("Unknown level authoring operation.");
  }
}

function parseArgs<T>(schema: z.ZodType<T>, value: unknown, run: (args: T) => Reply): Reply {
  const args = schema.safeParse(value);
  return args.success ? run(args.data) : Promise.resolve(err(z.prettifyError(args.error)));
}

function describe(project: ProjectSnapshot) {
  const game = DESKTOP_GAMES.find((entry) => entry.id === project.manifest.game)?.globals.GAME_TYPE;
  if (game === undefined) return err("Unknown project game.");
  return ok({
    defaultDimensions: getDefaultDimensions(game),
    requirements: getLevelRequirements(game),
    baseLevels: GAME_PORT_CONFIGS[game].levels.map((level) => ({ ...level, baseLevel: getLevelIndex(level) })),
    customObjectSchema: z.toJSONSchema(scriptCustomObjectDefinitionSchema, { io: "input" }),
    scriptBindingsSchema: z.toJSONSchema(scriptLevelStateSchema, { io: "input" }),
  });
}

function inspect(input: LevelProjectInput) {
  const header = input.data.headerData?.Hedr[1000].obj;
  return {
    header, baseLevel: input.baseLevel,
    heightCount: input.data.terrainData?.YCrd[1000].obj.length ?? 0,
    nativeItemCount: input.data.itemData?.Itms[1000].obj.length ?? 0,
    textureCount: input.mapImages.length,
    geometryCounts: {
      fences: input.data.fenceData?.Fenc[1000].obj.length ?? 0,
      water: input.data.liquidData?.Liqd[1000].obj.length ?? 0,
      splines: input.data.splineData?.Spln[1000].obj.length ?? 0,
    },
    luaPaths: Object.keys(input.workspace.sourceFiles),
    scriptAudio: listScriptAudio(input.workspace),
    supportedHooks: input.workspace.context.supportedHooks,
    customObjects: input.workspace.customObjects,
    bindings: input.workspace.levels[input.workspace.context.levelKey],
  };
}

async function saveEdit(store: Store, project: ProjectSnapshot, id: string, input: LevelProjectInput, edit: Edit): Reply {
  if (store.get(desktopProjectDirtyAtom) || store.get(desktopProjectAtom)?.folder !== project.folder)
    return err("The active editor state changed. Save current edits and retry.");
  const edited = await edit(input);
  if (edited.isErr()) return err(edited.error);
  return edited.value.data === input.data && edited.value.mapImages === input.mapImages
    ? saveAgentLevelScripts(project, id, edited.value) : saveAgentLevel(project, id, edited.value);
}
