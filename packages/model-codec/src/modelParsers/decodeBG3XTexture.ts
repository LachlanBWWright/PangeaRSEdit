import { err, ok, type Result } from "neverthrow";
import { decodeETC1 } from "./decodeETC1";
import { decodePVRTC4 } from "./decodePVRTC4";
import type { BG3XCompressedTexture } from "./normalizeBG3X";

function etc1Payload(
  texture: BG3XCompressedTexture,
  paddedWidth: number,
  paddedHeight: number,
): Result<Uint8Array, string> {
  const { bytes, width, height } = texture;
  const size = paddedWidth * paddedHeight / 2;
  if (bytes.length === size) return ok(bytes);
  if (bytes.length !== size + 16) return err("invalid ETC1 payload size");

  // Android packages contain both raw ETC1 blocks and PKM-wrapped blocks.
  const header = new DataView(bytes.buffer, bytes.byteOffset, 16);
  if (
    header.getUint32(0) !== 0x504b4d20 ||
    header.getUint32(4) !== 0x31300000 ||
    header.getUint16(8) !== paddedWidth ||
    header.getUint16(10) !== paddedHeight ||
    header.getUint16(12) !== width ||
    header.getUint16(14) !== height
  ) return err("invalid ETC1 PKM header");
  return ok(bytes.subarray(16));
}

function isPowerOfTwo(value: number): boolean {
  return (value & (value - 1)) === 0;
}

function texturePayload(texture: BG3XCompressedTexture): Result<Uint8Array, string> {
  const { format, width, height, bytes } = texture;
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || width * height > 4096 ** 2) {
    return err("texture dimensions are outside the supported range");
  }
  if (format === "ETC1") {
    return etc1Payload(texture, Math.ceil(width / 4) * 4, Math.ceil(height / 4) * 4);
  }
  if (width < 8 || height < 8 || !isPowerOfTwo(width) || !isPowerOfTwo(height)) {
    return err("PVRTC requires power-of-two dimensions of at least eight pixels");
  }
  if (bytes.length !== width * height / 2) {
    return err("invalid PVRTC 4bpp payload size");
  }
  return ok(bytes);
}

export function decodeBG3XTexture(texture: BG3XCompressedTexture): Result<Uint8Array, string> {
  const { format, width, height, hasAlpha } = texture;
  return texturePayload(texture)
    .andThen((bytes) => format === "PVRTC"
      ? ok(decodePVRTC4(bytes, width, height, hasAlpha))
      : decodeETC1(bytes, width, height))
    .mapErr((error) => `${texture.format} texture for material ${texture.materialIndex}: ${error}`);
}
