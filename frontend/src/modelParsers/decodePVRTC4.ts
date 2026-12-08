const standardWeights = [0, 3, 5, 8];
const punchThroughWeights = [0, 4, 4, 8];

function expand(value: number, bits: number): number {
  return (value << (5 - bits)) | (value >>> (2 * bits - 5));
}

function unpackEndpoint(color: number, second: boolean, output: Uint8Array, offset: number) {
  if (color & 0x8000) {
    output[offset] = (color >>> 10) & 31;
    output[offset + 1] = (color >>> 5) & 31;
    output[offset + 2] = second ? color & 31 : expand((color >>> 1) & 15, 4);
    output[offset + 3] = 15;
    return;
  }
  output[offset] = expand((color >>> 8) & 15, 4);
  output[offset + 1] = expand((color >>> 4) & 15, 4);
  output[offset + 2] = second ? expand(color & 15, 4) : expand((color >>> 1) & 7, 3);
  output[offset + 3] = (color >>> 11) & 14;
}

function twiddledIndex(x: number, y: number, sharedBits: number): number {
  let index = 0;
  for (let bit = 0; bit < sharedBits; bit++) {
    index |= ((y >>> bit) & 1) << (2 * bit);
    index |= ((x >>> bit) & 1) << (2 * bit + 1);
  }
  return index | (((x | y) >>> sharedBits) << (2 * sharedBits));
}

function interpolate(
  endpoints: Uint8Array,
  topLeft: number,
  topRight: number,
  bottomLeft: number,
  bottomRight: number,
  offset: number,
  xWeight: number,
  yWeight: number,
  wordWidth: number,
): number {
  const top = (endpoints[topLeft + offset] ?? 0) * (wordWidth - xWeight)
    + (endpoints[topRight + offset] ?? 0) * xWeight;
  const bottom = (endpoints[bottomLeft + offset] ?? 0) * (wordWidth - xWeight)
    + (endpoints[bottomRight + offset] ?? 0) * xWeight;
  const weighted = top * (4 - yWeight) + bottom * yWeight;
  const shift = wordWidth === 8 ? 1 : 0;
  return (offset & 3) === 3
    ? (weighted >>> shift) + (weighted >>> (4 + shift))
    : (weighted >>> (1 + shift)) + (weighted >>> (6 + shift));
}

/** Decode validated PVRTC1 4bpp words. Endpoint samples sit at the centers of their blocks. */
export function decodePVRTC4(bytes: Uint8Array, width: number, height: number, hasAlpha: boolean): Uint8Array {
  return decodePVRTC(bytes, width, height, hasAlpha, 4);
}

export function decodePVRTC2(bytes: Uint8Array, width: number, height: number): Uint8Array {
  return decodePVRTC(bytes, width, height, false, 8);
}

function decodePVRTC(bytes: Uint8Array, width: number, height: number, hasAlpha: boolean, wordWidth: 4 | 8): Uint8Array {
  const blocksWide = width / wordWidth;
  const blocksHigh = height / 4;
  const sharedBits = Math.log2(Math.min(blocksWide, blocksHigh));
  const endpoints = new Uint8Array(bytes.length);
  const blockOffsets = new Uint32Array(blocksWide * blocksHigh);
  const words = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const modulation = wordWidth === 8 ? new Int8Array(width * height) : undefined;
  const wordShift = wordWidth === 8 ? 3 : 2;
  const halfWord = wordWidth / 2;
  for (let y = 0; y < blocksHigh; y++) {
    for (let x = 0; x < blocksWide; x++) {
      const offset = twiddledIndex(x, y, sharedBits) * 8;
      blockOffsets[y * blocksWide + x] = offset;
      unpackEndpoint(words.getUint16(offset + 4, true), false, endpoints, offset);
      unpackEndpoint(words.getUint16(offset + 6, true), true, endpoints, offset + 4);
      if (modulation) {
        unpackPVRTC2Modulation(modulation, width, y * 4 * width + x * 8, words.getUint32(offset, true), (words.getUint8(offset + 4) & 1) !== 0);
      }
    }
  }

  const pixels = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    const top = (((y - 2) >> 2) & (blocksHigh - 1)) * blocksWide;
    const bottom = (((y + 2) >> 2) & (blocksHigh - 1)) * blocksWide;
    const ownRow = (y >> 2) * blocksWide;
    const yWeight = (y - 2) & 3;
    for (let x = 0; x < width; x++) {
      const left = ((x - halfWord) >> wordShift) & (blocksWide - 1);
      const right = ((x + halfWord) >> wordShift) & (blocksWide - 1);
      const word = blockOffsets[ownRow + (x >> wordShift)] ?? 0;
      const mode = words.getUint8(word + 4) & 1;
      const selector = (words.getUint32(word, true) >>> (2 * ((y & 3) * 4 + (x & 3)))) & 3;
      const blend = modulation
        ? readPVRTC2Modulation(modulation, x, y, width, height)
        : (mode ? punchThroughWeights : standardWeights)[selector] ?? 0;
      const target = (y * width + x) * 4;
      const tl = blockOffsets[top + left] ?? 0;
      const tr = blockOffsets[top + right] ?? 0;
      const bl = blockOffsets[bottom + left] ?? 0;
      const br = blockOffsets[bottom + right] ?? 0;
      const xWeight = (x - halfWord) & (wordWidth - 1);
      for (let channel = 0; channel < 4; channel++) {
        if (channel === 3 && (!hasAlpha || (mode && selector === 2))) {
          pixels[target + channel] = hasAlpha ? 0 : 255;
          continue;
        }
        const a = interpolate(endpoints, tl, tr, bl, br, channel, xWeight, yWeight, wordWidth);
        const b = interpolate(endpoints, tl, tr, bl, br, channel + 4, xWeight, yWeight, wordWidth);
        pixels[target + channel] = (a * (8 - blend) + b * blend) >>> 3;
      }
    }
  }
  return pixels;
}
import { readPVRTC2Modulation, unpackPVRTC2Modulation } from "./pvrtc2Modulation";

