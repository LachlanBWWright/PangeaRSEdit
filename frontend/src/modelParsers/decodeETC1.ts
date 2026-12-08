import { err, ok, type Result } from "neverthrow";

const modifiers = [
  [2, 8, -2, -8], [5, 17, -5, -17], [9, 29, -9, -29], [13, 42, -13, -42],
  [18, 60, -18, -60], [24, 80, -24, -80], [33, 106, -33, -106], [47, 183, -47, -183],
];

function signedDelta(channel: number): number {
  return (channel & 3) - (channel & 4);
}

function unpackColorPair(channel: number, differential: boolean): readonly [number, number] {
  if (!differential) return [(channel >>> 4) * 17, (channel & 15) * 17];
  const first = channel >>> 3;
  const second = first + signedDelta(channel);
  return [(first << 3) | (first >>> 2), (second << 3) | (second >>> 2)];
}

function clampByte(value: number): number {
  return Math.min(255, Math.max(0, value));
}

function writeBlock(
  pixels: Uint8Array, width: number, height: number, startX: number, startY: number,
  colorWord: number, selectors: number,
): boolean {
  const differential = (colorWord & 2) !== 0;
  const horizontalSplit = (colorWord & 1) !== 0;
  const red = unpackColorPair(colorWord >>> 24, differential);
  const green = unpackColorPair((colorWord >>> 16) & 255, differential);
  const blue = unpackColorPair((colorWord >>> 8) & 255, differential);
  if ([red[1], green[1], blue[1]].some((value) => value < 0 || value > 255)) return false;
  const tables = [modifiers[(colorWord >>> 5) & 7], modifiers[(colorWord >>> 2) & 7]];

  for (let y = 0; y < Math.min(4, height - startY); y++) {
    for (let x = 0; x < Math.min(4, width - startX); x++) {
      const bit = x * 4 + y;
      const selector = ((selectors >>> bit) & 1) | (((selectors >>> (bit + 16)) & 1) << 1);
      const half = (horizontalSplit ? y : x) < 2 ? 0 : 1;
      const modifier = tables[half]?.[selector] ?? 0;
      const target = ((startY + y) * width + startX + x) * 4;
      pixels[target] = clampByte(red[half] + modifier);
      pixels[target + 1] = clampByte(green[half] + modifier);
      pixels[target + 2] = clampByte(blue[half] + modifier);
      pixels[target + 3] = 255;
    }
  }
  return true;
}

/** Decode validated ETC1 blocks, cropping the padded edge blocks to the source dimensions. */
export function decodeETC1(bytes: Uint8Array, width: number, height: number): Result<Uint8Array, string> {
  const blocks = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const pixels = new Uint8Array(width * height * 4);
  let offset = 0;
  for (let y = 0; y < height; y += 4) {
    for (let x = 0; x < width; x += 4) {
      if (!writeBlock(pixels, width, height, x, y, blocks.getUint32(offset), blocks.getUint32(offset + 4))) {
        return err(`invalid ETC1 differential color at byte ${offset}`);
      }
      offset += 8;
    }
  }
  return ok(pixels);
}
