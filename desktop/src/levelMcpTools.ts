import type { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { err, ok, type Result } from "neverthrow";
import { z } from "zod";
import { assetImportRecipeSchema, gameIdSchema, hostRequestSchema, levelAuthoring, relativePathSchema, scriptStateQuerySchema, type HostError, type HostRequest,
  type LevelAuthoringName } from "@pangea/desktop-contracts";
import { failure } from "./files.ts";
import { describeAssetAuthoring } from "./assetAuthoringProfile.ts";
import { preflightGlbModel } from "./assetPreflight.ts";

const glbBase64 = z.base64().max(3 * 1024 * 1024);
const referenceBytes = z.object({ path: relativePathSchema, bytes: z.instanceof(Uint8Array) });

type Run = (args: unknown) => Promise<Result<unknown, HostError>>;
type HostRun = (request: HostRequest, writes: boolean) => ReturnType<Run>;
type EditorRun = (name: LevelAuthoringName, args: unknown) => ReturnType<Run>;

function tool<T extends z.ZodRawShape>(description: string, schema: z.ZodObject<T>,
  run: (data: z.output<z.ZodObject<T>>) => ReturnType<Run>) {
  const inputSchema = { ...z.toJSONSchema(schema, { io: "input" }), type: "object" };
  return {
    description, inputSchema,
    run: (args: unknown) => {
      const parsed = schema.safeParse(args);
      return parsed.success ? run(parsed.data) : Promise.resolve(err(failure(z.prettifyError(parsed.error), "invalid")));
    },
  };
}

function hostTool<T extends z.ZodRawShape>(host: HostRun, operation: HostRequest["operation"],
  description: string, schema: z.ZodObject<T>, writes = false) {
  return tool(description, schema, (args) => {
    const request = hostRequestSchema.safeParse({ ...args, operation });
    return request.success ? host(request.data, writes) : Promise.resolve(err(failure("Invalid desktop operation", "invalid")));
  });
}

export function registerLevelMcpTools(server: Server, host: HostRun, editor: EditorRun) {
  const id = z.object({ id: z.uuid() });
  const empty = z.object({});
  const tools = new Map(Object.entries({
    inspect_project: hostTool(host, "project.inspect", "Get the open project's revision, game, level IDs, and managed files. Start here.", empty),
    describe_level_authoring: tool("Get base levels, level dimensions, and JSON schemas for custom objects and script bindings.",
      levelAuthoring.describe_level_authoring, (args) => editor("describe_level_authoring", args)),
    inspect_level: tool("Read a saved level's summary, Lua paths, objects, and bindings.",
      levelAuthoring.inspect_level, (args) => editor("inspect_level", args)),
    read_terrain_heights: tool("Read a page of indexed floor vertices from a saved level.",
      levelAuthoring.read_terrain_heights, (args) => editor("read_terrain_heights", args)),
    list_native_items: tool("Read a page of native terrain items. Offset and item indices are zero-based.",
      levelAuthoring.list_native_items, (args) => editor("list_native_items", args)),
    read_level_texture: tool("Read an existing terrain texture as base64 PNG. Get the texture count from inspect_level.",
      levelAuthoring.read_level_texture, (args) => editor("read_level_texture", args)),
    replace_level_texture: tool("Replace an existing terrain texture with base64 PNG of the same dimensions.",
      levelAuthoring.replace_level_texture, (args) => editor("replace_level_texture", args)),
    create_level: tool("Create and save a blank level for the open project's game. Supply the current project revision.",
      levelAuthoring.create_level, (args) => editor("create_level", args)),
    edit_terrain_heights: tool("Set indexed terrain vertex heights and save the level. Indices are zero-based and row-major.",
      levelAuthoring.edit_terrain_heights, (args) => editor("edit_terrain_heights", args)),
    edit_lua_source: tool("Write a project Lua source file and compile the level before saving.",
      levelAuthoring.edit_lua_source, (args) => editor("edit_lua_source", args)),
    read_lua_source: tool("Read a project's Lua source by its workspace path.",
      levelAuthoring.read_lua_source, (args) => editor("read_lua_source", args)),
    import_script_audio: tool("Import a PCM WAV as a level script asset. Play it from Lua with pangea.audio.play('custom.<id>').",
      levelAuthoring.import_script_audio, (args) => editor("import_script_audio", args)),
    validate_level: tool("Check that the saved level and Lua workspace can be serialized for native playtesting.",
      levelAuthoring.validate_level, (args) => editor("validate_level", args)),
    replace_level_script_bindings: tool("Replace a level's script bindings with a complete validated binding object. Inspect the level first; schema is in describe_level_authoring.",
      levelAuthoring.replace_level_script_bindings, (args) => editor("replace_level_script_bindings", args)),
    add_level_geometry: tool("Add a native fence, water polygon, or spline from ordered world-space X/Z points.",
      levelAuthoring.add_level_geometry, (args) => editor("add_level_geometry", args)),
    define_custom_object: tool("Create or update a custom object definition. Link it to a Lua source and optionally a project model asset.",
      levelAuthoring.define_custom_object, (args) => editor("define_custom_object", args)),
    place_custom_object: tool("Place an existing custom object at a world-space position and save the level.",
      levelAuthoring.place_custom_object, (args) => editor("place_custom_object", args)),
    move_custom_object_placement: tool("Move an existing custom object placement to a new world-space position.",
      levelAuthoring.move_custom_object_placement, (args) => editor("move_custom_object_placement", args)),
    remove_custom_object_placement: tool("Remove a custom object placement by its ID and save the level.",
      levelAuthoring.remove_custom_object_placement, (args) => editor("remove_custom_object_placement", args)),
    manage_level: tool("Rename, duplicate, delete, or reorder an existing saved level.",
      levelAuthoring.manage_level, (args) => editor("manage_level", args)),
    edit_native_item: tool("Add a native terrain item, replace the item at an index, or remove it with a null item and its index.",
      levelAuthoring.edit_native_item, (args) => editor("edit_native_item", args)),
    playtest_level: tool("Compile and playtest a saved level in its installed native game.",
      levelAuthoring.playtest_level, (args) => editor("playtest_level", args)),
    list_model_assets: hostTool(host, "assets.list", "List the open project's shared model assets.", empty),
    describe_asset_authoring: tool("Get a game's native asset formats, skeleton limits, stock references, and guidance for Blender or Shapes. Use before creating assets.",
      z.object({ game: gameIdSchema }), async ({ game }) => ok(describeAssetAuthoring(game))),
    read_stock_asset_reference: tool("Get one listed stock model, skeleton, or Shapes reference as base64 from the installed game data.",
      z.object({ game: gameIdSchema, path: relativePathSchema }), async ({ game, path }) => {
        if (!describeAssetAuthoring(game).stockReferences.some((reference) => reference.files.includes(path)))
          return err(failure("Use a path listed by describe_asset_authoring for this game", "invalid"));
        const file = await host({ operation: "games.asset-read", game, path }, false);
        if (file.isErr()) return err(file.error);
        const parsed = referenceBytes.safeParse(file.value);
        if (!parsed.success) return err(failure("Invalid native reference data", "invalid"));
        return ok({ path: parsed.data.path, base64: Buffer.from(parsed.data.bytes).toString("base64") });
      }),
    preflight_glb_model: tool("Dry-run the native GLB importer and report compatibility, clips, and warnings without changing the project.",
      z.object({ game: gameIdSchema, base64: glbBase64, recipe: assetImportRecipeSchema.optional() }),
      ({ game, base64, recipe }) => preflightGlbModel(game, Buffer.from(base64, "base64"), recipe)),
    inspect_model_skeleton: hostTool(host, "assets.inspect-skeleton",
      "Inspect an imported model's native skeleton companion, clip indices, durations, and events. Includes Otto Matic timing and loop setup guidance.", id),
    reimport_model_asset: tool("Reconvert a model from its existing source using a complete import recipe. Review any pending revision before accepting it.",
      id.extend({ recipe: assetImportRecipeSchema }), ({ id, recipe }) => host({ operation: "assets.reimport", id, recipe, relocate: false }, true)),
    import_glb_model: tool("Import a GLB into the open project's model library. Provide base64-encoded GLB bytes.",
      z.object({ name: z.string().min(1).max(120), base64: glbBase64 }),
      ({ name, base64 }) => host({ operation: "assets.import-buffer", format: "glb", name, bytes: Buffer.from(base64, "base64") }, true)),
    list_model_import_reviews: hostTool(host, "assets.pending", "List pending model imports that need conversion review.", empty),
    accept_model_import: hostTool(host, "assets.accept", "Accept a pending model revision after reviewing conversion results.", id.extend({ revision: z.uuid() }), true),
    discard_model_import: hostTool(host, "assets.discard", "Discard a pending model revision.", id.extend({ revision: z.uuid() }), true),
    list_playtests: hostTool(host, "games.runs", "List game runs and their current diagnostics.", empty),
    inspect_playtest_objects: hostTool(host, "games.script-objects", "Read a page of live objects from a native run.",
      id.extend({ offset: z.number().int().nonnegative().default(0), scriptedOnly: z.boolean().default(true) })),
    inspect_playtest_lua_state: hostTool(host, "games.script-state", "Read a page of a live object's Lua state. Use its handle from inspect_playtest_objects.",
      scriptStateQuerySchema.extend({ id: z.uuid() })),
    stop_playtest: hostTool(host, "games.stop", "Stop a native game run by ID.", id),
  }));
  server.setRequestHandler(ListToolsRequestSchema, () => ({
    tools: [...tools].map(([name, { description, inputSchema }]) => ({ name, description, inputSchema: { ...inputSchema, type: "object" } })),
  }));
  server.setRequestHandler(CallToolRequestSchema, async ({ params }) => {
    const selected = tools.get(params.name);
    const result = selected ? await selected.run(params.arguments ?? {}) : err(failure("Unknown Pangea tool.", "invalid"));
    return result.isOk() ? { content: [{ type: "text", text: JSON.stringify(result.value ?? null) }] }
      : { isError: true, content: [{ type: "text", text: `${result.error.code}: ${result.error.message}` }] };
  });
}
