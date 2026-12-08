import { describe, expect, it } from "vitest";
import { parseAirWingsTerrain } from "./parseAirWingsTerrain";
import { decodePVRTC2 } from "./decodePVRTC4";

function terrainFixture(extraBytes = 0) {
  const grid = 588;
  const tileIds = grid + 9 * 9 * 4;
  const legacy = tileIds + 6 + 16384;
  const item = legacy + 22;
  const buffer = new ArrayBuffer(item + 28 + extraBytes);
  const view = new DataView(buffer);
  view.setUint32(0, 1, true);
  view.setUint32(4, 1, true);
  view.setUint32(8, 1, true);
  view.setUint32(12, 1, true);
  view.setFloat32(16, 256, true);
  new Uint8Array(buffer).set(new TextEncoder().encode("/Art/Test.psd"), 48);
  view.setFloat32(grid + 4, 0.5, true);
  view.setUint16(item, 15, true);
  view.setFloat32(item + 12, 10.5, true);
  view.setFloat32(item + 16, 20, true);
  return buffer;
}

describe("Air Wings terrain", () => {
  it("loads the height grid, texture block and placed item", () => {
    const result = parseAirWingsTerrain(terrainFixture());
    expect(result.isOk()).toBe(true);
    if (result.isErr()) return;
    expect(result.value.elevations).toHaveLength(81);
    expect(result.value.elevations[1]).toBe(0.5);
    expect(result.value.textures[0]).toHaveLength(16384);
    expect(result.value.items[0]).toMatchObject({ type: 15, x: 10.5, z: 20 });
  });

  it("rejects truncated texture and placement data", () => {
    const buffer = terrainFixture();
    for (const end of [2000, buffer.byteLength - 1]) {
      expect(parseAirWingsTerrain(buffer.slice(0, end)).isErr()).toBe(true);
    }
  });

  it("decodes fence points and spline item placements", () => {
    const buffer = terrainFixture(56);
    const view = new DataView(buffer);
    const fence = buffer.byteLength - 56;
    const spline = fence + 12;
    view.setUint32(28, 1, true);
    view.setUint32(32, 1, true);
    view.setUint16(fence, 2, true);
    view.setUint16(fence + 2, 1, true);
    view.setFloat32(fence + 4, 8, true);
    view.setUint16(spline, 1, true);
    view.setFloat32(spline + 6, 15, true);
    view.setUint16(spline + 10, 1, true);
    view.setUint16(spline + 12, 25, true);
    view.setFloat32(spline + 40, 0.75, true);
    const result = parseAirWingsTerrain(buffer);
    expect(result.isOk()).toBe(true);
    if (result.isErr()) return;
    expect(result.value.fences[0]).toEqual({ type: 2, points: [{ x: 8, z: 0 }] });
    expect(result.value.splines[0]).toMatchObject({
      points: [{ x: 0, z: 15 }],
      items: [{ type: 25, placement: 0.75 }],
    });
  });

  it("decodes opaque PVRTC 2bpp terrain texture words", () => {
    const bytes = new Uint8Array(32);
    const view = new DataView(bytes.buffer);
    for (let offset = 0; offset < bytes.length; offset += 8) {
      view.setUint32(offset, 0x55555555, true);
      view.setUint32(offset + 4, 0xffff8000, true);
    }
    expect(Array.from(decodePVRTC2(bytes, 16, 8).subarray(0, 8)))
      .toEqual([255, 255, 255, 255, 0, 0, 0, 255]);
  });
});
