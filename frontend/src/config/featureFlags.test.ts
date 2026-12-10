import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_FEATURE_FLAGS, featureFlagsSchema } from "./featureFlags";

describe("Lua Engine feature flag", () => {
  it("is off by default independently of scripting and migrates older settings", () => {
    expect(DEFAULT_FEATURE_FLAGS.luaEngine).toBe(false);
    const flags = featureFlagsSchema.safeParse({ scripting: true });
    expect(flags.success && flags.data.luaEngine).toBe(false);
  });
});

describe("sample scripting levels feature flag", () => {
  it("keeps playable samples hidden by default and migrates older settings", () => {
    expect(DEFAULT_FEATURE_FLAGS.sampleScriptingLevels).toBe(false);
    const result = featureFlagsSchema.safeParse({ scripting: true });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.sampleScriptingLevels).toBe(false);
  });
});

describe("item model mapping preview feature flag", () => {
  it("is disabled by default", () => {
    expect(DEFAULT_FEATURE_FLAGS.itemModelMappingPreview).toBe(false);
  });

  it("migrates stored flags that predate the setting", () => {
    const result = featureFlagsSchema.safeParse({ multiplayer: false, scripting: false });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.itemModelMappingPreview).toBe(false);
  });
});

describe("multiplayer debugging feature flag", () => {
  it("is disabled by default", () => {
    expect(DEFAULT_FEATURE_FLAGS.multiplayerDebug).toBe(false);
  });

  it("migrates stored flags that predate the setting", () => {
    const result = featureFlagsSchema.safeParse({
      multiplayer: false,
      scripting: false,
    });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.multiplayerDebug).toBe(false);
  });
});

describe("script item demo levels feature flag", () => {
  it("is disabled by default", () => {
    expect(DEFAULT_FEATURE_FLAGS.scriptItemDemoLevels).toBe(false);
  });

  it("migrates stored flags that predate the setting", () => {
    const result = featureFlagsSchema.safeParse({
      multiplayer: false,
      scripting: false,
      itemModelMappingPreview: false,
    });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.scriptItemDemoLevels).toBe(false);
  });
});

describe("level validation feature flag", () => {
  it("is disabled by default", () => {
    expect(DEFAULT_FEATURE_FLAGS.levelValidation).toBe(false);
  });

  it("migrates stored flags that predate the setting", () => {
    const result = featureFlagsSchema.safeParse({ multiplayer: false, scripting: false });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.levelValidation).toBe(false);
  });
});

describe("level output cache feature flag", () => {
  it("is disabled by default", () => {
    expect(DEFAULT_FEATURE_FLAGS.levelOutputCache).toBe(false);
  });

  it("migrates stored flags that predate the setting", () => {
    const result = featureFlagsSchema.safeParse({
      multiplayer: false,
      scripting: false,
    });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.levelOutputCache).toBe(false);
  });
});

describe("level metadata feature flag", () => {
  it("is disabled by default", () => {
    expect(DEFAULT_FEATURE_FLAGS.levelMetadata).toBe(false);
  });

  it("migrates stored flags that predate the setting", () => {
    const result = featureFlagsSchema.safeParse({ multiplayer: false, scripting: false });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.levelMetadata).toBe(false);
  });
});

describe("import any type feature flag", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("is disabled for new installs and stored settings that predate it", () => {
    expect(DEFAULT_FEATURE_FLAGS.importAnyType).toBe(false);
    const result = featureFlagsSchema.safeParse({ scripting: true });
    expect(result.success && result.data.importAnyType).toBe(false);
  });

  it("ignores a saved enabled flag outside development", () => {
    vi.stubEnv("DEV", false);
    const result = featureFlagsSchema.safeParse({ importAnyType: true });
    expect(result.success && result.data.importAnyType).toBe(false);
  });
});
