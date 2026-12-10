import * as fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { err, ok } from "neverthrow";
import type { AssetImportRecipe, GameId } from "@pangea/desktop-contracts";
import { convertAsset } from "./assetConversion.ts";
import { nativeModelTarget } from "./assetAuthoringProfile.ts";
import { failure, io } from "./files.ts";

export async function preflightGlbModel(game: GameId, bytes: Uint8Array, recipe?: AssetImportRecipe) {
  const target = nativeModelTarget(game);
  if (!target) return err(failure("Mighty Mike uses Shapes assets", "unsupported"));
  const staging = await io(() => fs.mkdtemp(path.join(os.tmpdir(), "pangea-model-preflight-")), "Cannot create model preflight directory");
  if (staging.isErr()) return err(staging.error);
  try {
    const sourcePath = path.join(staging.value, "source.glb");
    const written = await io(() => fs.writeFile(sourcePath, bytes), "Cannot stage the GLB for preflight");
    if (written.isErr()) return err(written.error);
    const converted = await convertAsset({
      sourcePath, game, recipe, stagingDirectory: staging.value, allowLossy: true,
      signal: new AbortController().signal, onProgress: () => {},
    });
    if (converted.isErr()) return err(converted.error);
    const asset = converted.value;
    return ok({
      game, format: target.format, skeleton: asset.skeletonPath !== null, warnings: asset.warnings,
      clips: asset.animationClips.map((name, index) => ({ name, index, events: asset.animationEvents[index] ?? [] })),
    });
  } finally {
    await io(() => fs.rm(staging.value, { recursive: true, force: true }), "Cannot remove model preflight staging");
  }
}
