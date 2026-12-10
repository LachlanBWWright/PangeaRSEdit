import { describe, expect, it } from "vitest";
import { parseBG3D } from "./parseBG3D";
import { parseAirWingsSkeletonHeader, parseAirWingsTerrainHeader } from "./airWingsHeaders";
import { decodeBG3XTexture } from "./decodeBG3XTexture";

function model() {
  const bytes = new Uint8Array(104);
  const view = new DataView(bytes.buffer);
  bytes.set(new TextEncoder().encode("BG3X 1.0"));
  view.setUint32(24, 1, true);
  view.setUint32(28, 1, true);
  view.setFloat32(32, 0.5, true);
  view.setFloat32(44, 1, true);
  view.setUint32(48, 14, true);
  view.setUint32(52, 8, true);
  view.setUint32(56, 8, true);
  view.setUint32(60, 32, true);
  bytes.fill(0xab, 68, 100);
  view.setUint32(100, 11, true);
  return bytes;
}

describe("Air Wings format readers", () => {
  it("opts into little-endian BG3X and retains compressed texture bytes", () => {
    const bytes = model();
    expect(parseBG3D(bytes.buffer).isErr()).toBe(true);
    const result = parseBG3D(bytes.buffer, undefined, { allowBG3X: true });
    expect(result.isOk()).toBe(true);
    if (result.isErr()) return;
    expect(result.value.materials[0]?.diffuseColor).toEqual([0.5, 0, 0, 1]);
    expect(result.value.bg3xCompressedTextures?.[0]).toEqual({
      materialIndex: 0, textureIndex: 0, format: "PVRTC", width: 8, height: 8,
      hasAlpha: false, bytes: new Uint8Array(32).fill(0xab),
    });
    expect(result.value.materials[0]?.textures[0]?.pixels).toHaveLength(8 * 8 * 4);
    expect(result.value.materials[0]?.textures[0]?.pixels[3]).toBe(255);
    expect(bytes[3]).toBe(0x58);
  });

  it("rejects a truncated compressed texture", () => {
    const result = parseBG3D(model().slice(0, 72).buffer, undefined, { allowBG3X: true });
    expect(result.isErr() && result.error).toMatch(/Truncated BG3X texture/);
  });

  it("keeps each PVRTC block's modulation in its own quadrant", () => {
    const bytes = new Uint8Array(32);
    const view = new DataView(bytes.buffer);
    [0, 0xffffffff, 0x55555555, 0xaaaaaaaa].forEach((modulation, index) => {
      view.setUint32(index * 8, modulation, true);
      view.setUint32(index * 8 + 4, 0xffff8000, true);
    });
    const result = decodeBG3XTexture({
      format: "PVRTC", width: 8, height: 8, bytes, hasAlpha: false,
      materialIndex: 0, textureIndex: 0,
    });
    expect(result.isOk()).toBe(true);
    if (result.isErr()) return;
    const red = (x: number, y: number) => result.value[(y * 8 + x) * 4];
    expect([red(1, 1), red(5, 1), red(1, 5), red(5, 5)]).toEqual([0, 95, 255, 159]);
  });

  it("decodes raw and PKM-wrapped ETC1 to the same RGBA pixels", () => {
    const raw = new Uint8Array(8);
    const pkm = new Uint8Array(24);
    pkm.set(new TextEncoder().encode("PKM 10"));
    const header = new DataView(pkm.buffer);
    for (const offset of [8, 10, 12, 14]) header.setUint16(offset, 4);

    for (const bytes of [raw, pkm]) {
      const result = decodeBG3XTexture({
        format: "ETC1", width: 4, height: 4, bytes, hasAlpha: false,
        materialIndex: 0, textureIndex: 0,
      });
      expect(result.isOk() && Array.from(result.value.slice(0, 4))).toEqual([2, 2, 2, 255]);
    }
  });

  it("reads mobile terrain and skeleton headers through separate entry points", () => {
    const terrain = new Uint8Array(128);
    const skeleton = new Uint8Array(32);
    terrain[0] = 1;
    skeleton[1] = 2;
    terrain.set(new TextEncoder().encode("/Art/Terrain/Training.psd"), 48);
    skeleton.set(new TextEncoder().encode("Hand.bg3d"), 4);
    const terrainHeader = parseAirWingsTerrainHeader(terrain.buffer);
    const skeletonHeader = parseAirWingsSkeletonHeader(skeleton.buffer);
    expect(terrainHeader.isOk() && terrainHeader.value.sourceTexturePath).toBe("/Art/Terrain/Training.psd");
    expect(skeletonHeader.isOk() && skeletonHeader.value.modelFileName).toBe("Hand.bg3d");
    expect(parseAirWingsTerrainHeader(skeleton.buffer).isErr()).toBe(true);
    expect(parseAirWingsSkeletonHeader(terrain.buffer).isErr()).toBe(true);
  });
});
