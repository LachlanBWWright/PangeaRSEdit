import { z } from "zod";

const name = z.string().min(1).max(120);
const levelId = z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/);
const revision = z.string().min(1).max(128);
const baseLevel = z.number().int().nonnegative().max(999);
const index = z.number().int().nonnegative();
const position = z.object({ x: z.number(), y: z.number(), z: z.number() });
const target = { levelId, revision };
const luaPath = z.string().max(240).regex(/^Data\/Scripts\/(?:[\w-]+\/)*[\w-][\w.-]*\.lua$/);
const geometryKind = z.enum(["fence", "water", "spline"]);

export const levelAuthoring = {
  describe_level_authoring: z.object({ revision }),
  inspect_level: z.object({ ...target }),
  read_terrain_heights: z.object({ ...target, offset: index.default(0), count: z.number().int().min(1).max(4096).default(512) }),
  list_native_items: z.object({ ...target, offset: index.default(0), count: z.number().int().min(1).max(512).default(100) }),
  read_level_texture: z.object({ ...target, index }),
  replace_level_texture: z.object({ ...target, index, png: z.base64().max(2 * 1024 * 1024) }),
  create_level: z.object({ revision, name, baseLevel, width: z.number().int().positive().max(512),
    height: z.number().int().positive().max(512), playerStart: z.boolean().default(true) }),
  edit_terrain_heights: z.object({ ...target, vertices: z.array(z.object({
    index, height: z.number().min(-32768).max(32767),
  })).min(1).max(4096) }),
  read_lua_source: z.object({ ...target, path: luaPath }),
  edit_lua_source: z.object({ ...target, path: luaPath,
    source: z.string().max(262144) }),
  import_script_audio: z.object({ ...target,
    id: z.string().regex(/^[a-z0-9][a-z0-9_-]{0,47}$/),
    wav: z.base64().max(Math.ceil(2 * 1024 * 1024 / 3) * 4),
  }),
  validate_level: z.object({ ...target }),
  replace_level_script_bindings: z.object({ ...target, bindings: z.record(z.string(), z.unknown()) }),
  add_level_geometry: z.object({ ...target, kind: z.enum(["fence", "water", "spline"]),
    points: z.array(z.object({ x: index.max(32767), z: index.max(32767) })).min(2).max(128) }),
  list_level_geometry: z.object({ ...target, kind: geometryKind, offset: index.default(0), count: z.number().int().min(1).max(128).default(32) }),
  remove_level_geometry: z.object({ ...target, kind: geometryKind, index }),
  define_custom_object: z.object({ ...target, definition: z.record(z.string(), z.unknown()) }),
  delete_custom_object_definition: z.object({ ...target, objectId: name }),
  place_custom_object: z.object({ ...target, objectId: name, label: name, position }),
  move_custom_object_placement: z.object({ ...target, placementId: name, position }),
  remove_custom_object_placement: z.object({ ...target, placementId: name }),
  manage_level: z.object({ ...target, action: z.enum(["rename", "duplicate", "delete", "up", "down"]), name: name.optional() }),
  edit_native_item: z.object({ ...target, index: index.optional(), item: z.object({
    x: index.max(2147483647), z: index.max(2147483647), type: index.max(65535), flags: index.max(65535).default(0),
    p0: index.max(255).default(0), p1: index.max(255).default(0), p2: index.max(255).default(0), p3: index.max(255).default(0),
  }).nullable() }),
  playtest_level: z.object({ ...target }),
};

export type LevelAuthoringName = keyof typeof levelAuthoring;
export const levelAuthoringRequest = z.object({ id: z.uuid(), name: z.enum(Object.keys(levelAuthoring)).refine(
  (name) => Object.hasOwn(levelAuthoring, name)),
  args: z.unknown(),
});
export const levelAuthoringResponse = z.object({ id: z.uuid(), result: z.discriminatedUnion("ok", [
  z.object({ ok: z.literal(true), value: z.unknown() }),
  z.object({ ok: z.literal(false), error: z.object({ code: z.string(), message: z.string() }) }),
]) });
