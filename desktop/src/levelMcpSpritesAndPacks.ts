import { err, ok, type Result } from "neverthrow";
import { z } from "zod";
import { spriteReadSchema, type HostError } from "@pangea/desktop-contracts";
import { failure } from "./files.ts";

export const MAX_MCP_BINARY_BYTES = 4 * 1024 * 1024;
export const MAX_MCP_BASE64_LENGTH = Math.ceil(MAX_MCP_BINARY_BYTES / 3) * 4;

export type EncodedSpriteRead = {
  asset: z.output<typeof spriteReadSchema>["asset"];
  fingerprint: string;
  imageBase64: string;
  metadataBase64: string | null;
};

export function encodeSpriteRead(value: unknown): Result<EncodedSpriteRead, HostError> {
  const parsed = spriteReadSchema.safeParse(value);
  if (!parsed.success) return err(failure("Invalid sprite data", "invalid"));
  const { imageBytes, metadataBytes } = parsed.data;
  if (imageBytes.byteLength > MAX_MCP_BINARY_BYTES) return err(failure("Sprite image is too large for MCP. Open it in the sprite editor.", "too-large"));
  return ok({
    asset: parsed.data.asset,
    fingerprint: parsed.data.fingerprint,
    imageBase64: Buffer.from(imageBytes).toString("base64"),
    metadataBase64: metadataBytes ? Buffer.from(metadataBytes).toString("base64") : null,
  });
}

export function decodeBase64Files(files: { path: string; base64: string }[]): { path: string; bytes: Uint8Array }[] {
  return files.map((file) => ({ path: file.path, bytes: Uint8Array.from(Buffer.from(file.base64, "base64")) }));
}

export type Page<T> = { offset: number; limit: number; total: number; items: T[] };

export function paginate(value: unknown, offset: number, limit: number): Result<Page<unknown>, HostError> {
  const parsed = z.array(z.unknown()).safeParse(value);
  if (!parsed.success) return err(failure("Expected a list from the desktop host", "invalid"));
  return ok({ offset, limit, total: parsed.data.length, items: parsed.data.slice(offset, offset + limit) });
}
