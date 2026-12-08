import { err, ok, type Result } from "neverthrow";

export interface BG3XCompressedTexture {
  materialIndex: number;
  textureIndex: number;
  format: "PVRTC" | "ETC1";
  width: number;
  height: number;
  hasAlpha: boolean;
  bytes: Uint8Array;
}

const headerSize = 20;

export function hasBG3XSignature(buffer: ArrayBuffer): boolean {
  return buffer.byteLength >= 4 && new DataView(buffer).getUint32(0) === 0x42473358;
}
const fixedTagSizes = new Map([
  [0, 4], [1, 16], [3, 0], [4, 0], [5, 52], [11, 0], [12, 28],
]);

function swapWords(source: DataView, output: DataView, start: number, end: number, target: number) {
  for (let offset = start; offset < end; offset += 4) {
    output.setUint32(target + offset - start, source.getUint32(offset, true));
  }
}

/** Translate mobile model records into the existing BG3D geometry representation. */
export function normalizeBG3X(buffer: ArrayBuffer): Result<{
  buffer: ArrayBuffer;
  compressedTextures: BG3XCompressedTexture[];
}, string> {
  if (buffer.byteLength < headerSize) return err("Truncated BG3X header");
  const source = new DataView(buffer);
  const input = new Uint8Array(buffer);
  const output = new Uint8Array(buffer.byteLength);
  const outputView = new DataView(output.buffer);
  output.set(input.subarray(0, headerSize));
  output[3] = 0x44;
  const compressedTextures: BG3XCompressedTexture[] = [];
  let read = headerSize;
  let write = headerSize;
  let materialIndex = -1;
  let textureIndex = 0;
  let points: number | undefined;
  let triangles: number | undefined;
  let groupDepth = 0;

  while (read + 4 <= buffer.byteLength) {
    const tag = source.getUint32(read, true);
    const start = read + 4;
    const compressed = tag === 14 || tag === 15;
    const structureSize = fixedTagSizes.get(tag) ?? arraySize(tag, points, triangles);
    const fieldsSize = compressed ? 16 : tag === 2 ? 36 : structureSize;
    if (fieldsSize === undefined) return err(`Unexpected BG3X tag ${tag} at offset ${read}`);
    if (start + fieldsSize > buffer.byteLength) return err(`Truncated BG3X tag ${tag} at offset ${read}`);
    const payloadSize = compressed
      ? source.getUint32(start + 8, true)
      : tag === 2 ? source.getUint32(start + 16, true) : 0;
    const payloadStart = start + fieldsSize;
    const end = payloadStart + payloadSize;
    if (end > buffer.byteLength) return err(`Truncated BG3X texture at offset ${read}`);

    if (tag === 0) {
      materialIndex++;
      textureIndex = 0;
    }
    if (tag === 3) groupDepth++;
    if (tag === 4) groupDepth--;
    if (groupDepth < 0 || groupDepth > 128) return err("Invalid BG3X group nesting");
    if (tag === 5) {
      if (source.getUint32(start + 4, true) > 4) return err("Invalid BG3X material count");
      points = source.getUint32(start + 28, true);
      triangles = source.getUint32(start + 32, true);
    }
    if ((tag === 1 || tag === 2 || compressed) && materialIndex < 0) {
      return err("BG3X material data precedes the first material");
    }
    if (compressed) {
      compressedTextures.push({
        materialIndex,
        textureIndex: textureIndex++,
        format: tag === 14 ? "PVRTC" : "ETC1",
        width: source.getUint32(start, true),
        height: source.getUint32(start + 4, true),
        hasAlpha: tag === 14 && source.getUint32(start + 12, true) === 1,
        bytes: input.subarray(payloadStart, end),
      });
      read = end;
      continue;
    }

    outputView.setUint32(write, tag);
    write += 4;
    if (tag === 9) {
      output.set(input.subarray(start, payloadStart), write);
    } else {
      swapWords(source, outputView, start, payloadStart, write);
    }
    write += fieldsSize;
    if (tag === 2) {
      textureIndex++;
      const sourceFormat = source.getUint32(start + 8, true);
      if (sourceFormat === 33638) {
        if (payloadSize % 2 !== 0) return err("Invalid BG3X packed texture size");
        for (let offset = 0; offset < payloadSize; offset += 2) {
          outputView.setUint16(write + offset, source.getUint16(payloadStart + offset, true));
        }
      } else {
        output.set(input.subarray(payloadStart, end), write);
      }
      write += payloadSize;
    }
    read = end;
    if (tag === 11) {
      if (read !== buffer.byteLength) return err("Unexpected bytes after BG3X end tag");
      return ok({ buffer: output.buffer.slice(0, write), compressedTextures });
    }
  }
  return err("Missing BG3X end tag");
}

function arraySize(tag: number, points: number | undefined, triangles: number | undefined) {
  if (tag === 10 && triangles !== undefined) return triangles * 12;
  if (points === undefined) return undefined;
  if (tag === 6 || tag === 7) return points * 12;
  if (tag === 8) return points * 8;
  if (tag === 9) return points * 4;
  return undefined;
}
