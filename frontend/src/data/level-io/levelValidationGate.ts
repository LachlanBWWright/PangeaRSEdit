import { err, ok, type Result } from "neverthrow";
import {
  BillyFrontierGlobals,
  Bugdom2Globals,
  BugdomGlobals,
  CroMagGlobals,
  Game,
  MightyMikeGlobals,
  Nanosaur2Globals,
  NanosaurGlobals,
  OttoGlobals,
  type GlobalsInterface,
} from "@/data/globals/globals";
import { parseLevelBytes } from "./parseLevelBytes";
import { validateLevelDataForGame } from "@/validation/validateLevelForGame";
import { validateLevelPlayability } from "@/validation/levelPlayability";
import { getExportObjectiveIssues, getLevelLaunchIssues, getLevelObjectiveIssues, usesTerrainPlayerStart } from "@/validation/levelObjectives";
import { getMetadataResourceMode, parseMetadataResourceFork } from "@/editor/subviews/metadata/metadataResource";
import { inferPreviewLevelFromFilename } from "@/editor/utils/gamePortConfig";
import type { LevelData } from "@/python/structSpecs/LevelTypes";

interface RuntimeValidationContext {
  levelNumber: number;
  purpose: "preview" | "download";
}

export function getGlobalsForGame(game: Game): GlobalsInterface {
  switch (game) {
    case Game.OTTO_MATIC:
      return OttoGlobals;
    case Game.BUGDOM:
      return BugdomGlobals;
    case Game.BUGDOM_2:
      return Bugdom2Globals;
    case Game.NANOSAUR:
      return NanosaurGlobals;
    case Game.NANOSAUR_2:
      return Nanosaur2Globals;
    case Game.CRO_MAG:
      return CroMagGlobals;
    case Game.BILLY_FRONTIER:
      return BillyFrontierGlobals;
    case Game.MIGHTY_MIKE:
      return MightyMikeGlobals;
    default:
      return OttoGlobals;
  }
}

function copyBytes(bytes: Uint8Array): ArrayBuffer {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  return buffer;
}

export async function parseRuntimeLevelForValidation(
  game: Game,
  dataBytes: Uint8Array | null,
  rsrcBytes: Uint8Array | null,
): Promise<Result<LevelData, string>> {
  const globals = getGlobalsForGame(game);
  const hasCompanion = getMetadataResourceMode(game) === "companion";
  const levelBytes = hasCompanion ? dataBytes : rsrcBytes ?? dataBytes;
  if (!levelBytes) {
    return err("Level data is unavailable for validation.");
  }

  const parsedResult = await parseLevelBytes({
    levelBytes: copyBytes(levelBytes),
    globals,
    strictRustNanosaur: false,
  });
  if (parsedResult.isErr()) {
    return err(parsedResult.error.message);
  }

  const data = parsedResult.value.levelData;
  if (hasCompanion && rsrcBytes) {
    const metadata = await parseMetadataResourceFork(copyBytes(rsrcBytes), globals.STRUCT_SPECS);
    if (metadata.isOk() && metadata.value) {
      data.Meta = { 1000: { name: "Level Metadata", order: 0, obj: metadata.value } };
    }
  }
  const structural = validateLevelDataForGame(data, game);
  return structural.isErr() ? err(structural.error) : ok(data);
}

export function validateRuntimeLevelForStage(
  data: LevelData,
  game: Game,
  context?: RuntimeValidationContext,
): Result<void, string> {
  // These files are dispatched unchanged. The editor's authoring flag cannot strip their Meta.
  const level = context?.levelNumber;
  const needsStart = level !== undefined && usesTerrainPlayerStart(game, level, data, true);
  const playable = validateLevelPlayability(data, game, needsStart, true,
    context?.purpose === "preview" ? "direct-preview" : undefined);
  if (playable.isErr() || level === undefined) return playable;
  const blockers = getLevelLaunchIssues(data, game, level, true);
  const issues = context?.purpose === "download"
    ? [...blockers, ...getLevelObjectiveIssues(data, game, level, true)]
    : blockers;
  return issues.length > 0 ? err([...new Set(issues)].join("\n")) : ok(undefined);
}

export async function validateLevelBytesForGame(
  game: Game,
  dataBytes: Uint8Array | null,
  rsrcBytes: Uint8Array | null,
  context?: RuntimeValidationContext,
): Promise<Result<void, string>> {
  const parsed = await parseRuntimeLevelForValidation(game, dataBytes, rsrcBytes);
  return parsed.andThen((data) => validateRuntimeLevelForStage(data, game, context));
}

export function validateLevelDataForGameIfEnabled(
  data: unknown,
  game: Game,
  enabled: boolean,
  fileName?: string,
): Result<void, string> {
  if (!enabled) return ok(undefined);
  const result = validateLevelDataForGame(data, game);
  return result.andThen(() => {
    const level = fileName === undefined ? undefined : inferPreviewLevelFromFilename(game, fileName);
    const requireStart = fileName !== undefined && (level !== undefined
      ? usesTerrainPlayerStart(game, level, data)
      : game === Game.NANOSAUR || game === Game.MIGHTY_MIKE);
    return validateLevelPlayability(data, game, requireStart).andThen(() => {
      if (fileName === undefined) return ok(undefined);
      const issues = getExportObjectiveIssues(data, game, level);
      return issues.length > 0 ? err(issues.join("\n")) : ok(undefined);
    });
  });
}
