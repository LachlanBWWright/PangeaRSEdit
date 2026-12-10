import { err, ok, Result } from "neverthrow";
import { z } from "zod";

const FEATURE_FLAGS_STORAGE_KEY = "pangea-feature-flags";

const multiplayerDefault = import.meta.env.VITE_MULTIPLAYER_ENABLED === "true";
const multiplayerDebugDefault =
  import.meta.env.VITE_MULTIPLAYER_DEBUG_ENABLED === "true";
const scriptingDefault = import.meta.env.VITE_SCRIPTING_ENABLED === "true";
const luaEngineDefault = import.meta.env.VITE_LUA_ENGINE_ENABLED === "true";
const itemModelMappingPreviewDefault =
  import.meta.env.VITE_ITEM_MODEL_MAPPING_PREVIEW_ENABLED === "true";
const scriptItemDemoLevelsDefault =
  import.meta.env.VITE_SCRIPT_ITEM_DEMO_LEVELS_ENABLED === "true";
const sampleScriptingLevelsDefault = import.meta.env.VITE_SAMPLE_SCRIPTING_LEVELS_ENABLED === "true";
const levelValidationDefault =
  import.meta.env.VITE_LEVEL_VALIDATION_ENABLED === "true";
const levelOutputCacheDefault =
  import.meta.env.VITE_LEVEL_OUTPUT_CACHE_ENABLED === "true";
const levelMetadataDefault =
  import.meta.env.VITE_LEVEL_METADATA_ENABLED === "true";
const importAnyTypeDefault =
  import.meta.env.DEV && import.meta.env.VITE_IMPORT_ANY_TYPE_ENABLED === "true";

export const featureFlagsSchema = z.object({
  multiplayer: z.boolean().default(multiplayerDefault),
  multiplayerDebug: z.boolean().default(multiplayerDebugDefault),
  scripting: z.boolean().default(scriptingDefault),
  luaEngine: z.boolean().default(luaEngineDefault),
  itemModelMappingPreview: z.boolean().default(itemModelMappingPreviewDefault),
  itemModelFootprints: z.boolean().default(false),
  scriptItemDemoLevels: z.boolean().default(scriptItemDemoLevelsDefault),
  sampleScriptingLevels: z.boolean().default(sampleScriptingLevelsDefault),
  levelValidation: z.boolean().default(levelValidationDefault),
  levelOutputCache: z.boolean().default(levelOutputCacheDefault),
  levelMetadata: z.boolean().default(levelMetadataDefault),
  importAnyType: z.boolean().default(importAnyTypeDefault)
    .transform((enabled) => import.meta.env.DEV && enabled),
});

export type FeatureFlags = z.infer<typeof featureFlagsSchema>;

export const DEFAULT_FEATURE_FLAGS: FeatureFlags = {
  multiplayer: multiplayerDefault,
  multiplayerDebug: multiplayerDebugDefault,
  scripting: scriptingDefault,
  luaEngine: luaEngineDefault,
  itemModelMappingPreview: itemModelMappingPreviewDefault,
  itemModelFootprints: false,
  scriptItemDemoLevels: scriptItemDemoLevelsDefault,
  sampleScriptingLevels: sampleScriptingLevelsDefault,
  levelValidation: levelValidationDefault,
  levelOutputCache: levelOutputCacheDefault,
  levelMetadata: levelMetadataDefault,
  importAnyType: importAnyTypeDefault,
};

export let ENABLE_SCRIPTS = false;

type FeatureFlagListener = () => void;

const listeners = new Set<FeatureFlagListener>();
let currentFlags = readStoredFeatureFlags();
ENABLE_SCRIPTS = currentFlags.scripting;

function readStoredFeatureFlags(): FeatureFlags {
  const storedValueResult = Result.fromThrowable(
    () => window.localStorage.getItem(FEATURE_FLAGS_STORAGE_KEY),
    () => undefined,
  )();

  if (storedValueResult.isErr() || storedValueResult.value === null) {
    return DEFAULT_FEATURE_FLAGS;
  }
  const storedValue = storedValueResult.value;

  const jsonResult = Result.fromThrowable(
    () => JSON.parse(storedValue),
    () => undefined,
  )();

  if (jsonResult.isErr()) return DEFAULT_FEATURE_FLAGS;

  const parsedFlags = featureFlagsSchema.safeParse(jsonResult.value);
  if (!parsedFlags.success) return DEFAULT_FEATURE_FLAGS;

  return parsedFlags.data;
}

function notifyFeatureFlagListeners(): void {
  listeners.forEach((listener) => listener());
}

export function getFeatureFlags(): FeatureFlags {
  return currentFlags;
}

export function subscribeToFeatureFlags(
  listener: FeatureFlagListener,
): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setFeatureFlags(flags: FeatureFlags): Result<void, Error> {
  const validatedFlags = featureFlagsSchema.safeParse(flags);
  if (!validatedFlags.success) {
    return err(new Error("The feature flag settings are invalid."));
  }

  const saveResult = Result.fromThrowable(
    () =>
      window.localStorage.setItem(
        FEATURE_FLAGS_STORAGE_KEY,
        JSON.stringify(validatedFlags.data),
      ),
    () => new Error("Feature flags could not be saved in this browser."),
  )();

  if (saveResult.isErr()) return saveResult;

  currentFlags = validatedFlags.data;
  ENABLE_SCRIPTS = currentFlags.scripting;
  notifyFeatureFlagListeners();
  return ok(undefined);
}
