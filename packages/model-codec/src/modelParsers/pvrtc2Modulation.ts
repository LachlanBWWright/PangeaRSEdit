const weights = [0, 3, 5, 8];

export function unpackPVRTC2Modulation(
  output: Int8Array, width: number, start: number, bits: number, interpolated: boolean,
) {
  if (!interpolated) {
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 8; x++) {
        output[start + y * width + x] = (bits & 1) * 8;
        bits >>>= 1;
      }
    }
    return;
  }

  const directional = (bits & 1) !== 0;
  const missing = directional ? ((bits & (1 << 20)) ? -1 : -2) : -3;
  bits = (bits & ~1) | ((bits >>> 1) & 1);
  if (directional) bits = (bits & ~(1 << 20)) | ((bits >>> 1) & (1 << 20));
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 8; x++) {
      const offset = start + y * width + x;
      if ((x ^ y) & 1) {
        output[offset] = missing;
      } else {
        output[offset] = weights[bits & 3] ?? 0;
        bits >>>= 2;
      }
    }
  }
}

export function readPVRTC2Modulation(samples: Int8Array, x: number, y: number, width: number, height: number) {
  const row = y * width;
  const weight = samples[row + x] ?? 0;
  if (weight >= 0) return weight;
  const left = samples[row + ((x - 1) & (width - 1))] ?? 0;
  const right = samples[row + ((x + 1) & (width - 1))] ?? 0;
  const up = samples[((y - 1) & (height - 1)) * width + x] ?? 0;
  const down = samples[((y + 1) & (height - 1)) * width + x] ?? 0;
  if (weight === -1) return (up + down + 1) >>> 1;
  if (weight === -2) return (left + right + 1) >>> 1;
  return (left + right + up + down + 2) >>> 2;
}
