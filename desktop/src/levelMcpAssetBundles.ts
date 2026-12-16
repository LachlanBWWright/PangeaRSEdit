import { err, ok, type Result } from "neverthrow";
import { z } from "zod";
import { portableAssetsSchema, projectAssetSchema, type HostError, type PortableAssets } from "@pangea/desktop-contracts";
import { failure } from "./files.ts";

const MAX_FILE_BASE64_LENGTH = 64 * 1024 * 1024;

export const encodedPortableAssetsSchema = z.object({
  version: z.literal(1),
  assets: z.array(projectAssetSchema).max(512),
  files: z.array(z.object({ path: z.string().max(240), base64: z.base64().max(MAX_FILE_BASE64_LENGTH) })).max(8192),
  warnings: z.array(z.string()).max(1024),
});
export type EncodedPortableAssets = z.output<typeof encodedPortableAssetsSchema>;

const binaryPayload = z.instanceof(Uint8Array);

export function encodePortableAssets(bundle: PortableAssets): EncodedPortableAssets {
  return {
    version: bundle.version,
    assets: bundle.assets,
    warnings: bundle.warnings,
    files: bundle.files.map((file) => ({ path: file.path, base64: Buffer.from(file.bytes).toString("base64") })),
  };
}

export function decodePortableAssets(input: EncodedPortableAssets): Result<PortableAssets, HostError> {
  const parsed = portableAssetsSchema.safeParse({
    ...input,
    files: input.files.map((file) => ({ path: file.path, bytes: Uint8Array.from(Buffer.from(file.base64, "base64")) })),
  });
  return parsed.success ? ok(parsed.data) : err(failure("Invalid asset bundle", "invalid"));
}

export function encodeExportedBundle(value: unknown): Result<EncodedPortableAssets, HostError> {
  const parsed = portableAssetsSchema.safeParse(value);
  return parsed.success ? ok(encodePortableAssets(parsed.data)) : err(failure("Invalid exported asset bundle", "invalid"));
}

export function encodeBinaryPreview(value: unknown): Result<{ base64: string }, HostError> {
  const parsed = binaryPayload.safeParse(value);
  return parsed.success ? ok({ base64: Buffer.from(parsed.data).toString("base64") }) : err(failure("Invalid preview data", "invalid"));
}
