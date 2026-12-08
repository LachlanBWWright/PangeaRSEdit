import { err, ok, type Result } from "neverthrow";
import { parseAirWingsTerrainHeader, type AirWingsTerrainHeader } from "./airWingsHeaders";

export const airWingsSupertilePixels = 256;
export const airWingsTilesPerSupertile = 8;
const headerSize = 588;
const textureSize = 16384;
const itemSize = 28;
const emptyTile = 0xffff;

interface TerrainPoint {
  x: number;
  z: number;
}

interface TerrainItem extends TerrainPoint {
  type: number;
  parameters: readonly [number, number, number, number];
  rotationDegrees: number;
  flags: number;
}

interface TerrainFence {
  type: number;
  points: TerrainPoint[];
}

interface TerrainSpline {
  points: TerrainPoint[];
  items: (TerrainItem & { placement: number })[];
}

export interface AirWingsTerrain extends AirWingsTerrainHeader {
  width: number;
  height: number;
  tileSize: number;
  elevations: Float32Array;
  textures: (Uint8Array | null)[];
  items: TerrainItem[];
  fences: TerrainFence[];
  splines: TerrainSpline[];
  legacySection: Uint8Array;
}

function readItem(view: DataView, offset: number): TerrainItem {
  return {
    type: view.getUint16(offset, true),
    parameters: [
      view.getUint16(offset + 2, true), view.getUint16(offset + 4, true),
      view.getUint16(offset + 6, true), view.getUint16(offset + 8, true),
    ],
    x: view.getFloat32(offset + 12, true),
    z: view.getFloat32(offset + 16, true),
    rotationDegrees: view.getFloat32(offset + 20, true),
    flags: view.getUint8(offset + 24),
  };
}

function readPoints(view: DataView, offset: number, count: number): TerrainPoint[] {
  const points: TerrainPoint[] = [];
  for (let index = 0; index < count; index++) {
    points.push({
      x: view.getFloat32(offset + index * 8, true),
      z: view.getFloat32(offset + index * 8 + 4, true),
    });
  }
  return points;
}

function parseObjects(view: DataView, offset: number): Result<
  Pick<AirWingsTerrain, "items" | "fences" | "splines" | "legacySection">, string
> {
  if (offset + 2 > view.byteLength) return err("Missing Air Wings legacy terrain section");
  // The iOS loader skips two record arrays here using the same vertex count.
  const legacyEnd = offset + 22 + 20 * view.getUint16(offset, true);
  const itemCount = view.getUint32(4, true);
  const itemsEnd = legacyEnd + itemCount * itemSize;
  if (itemsEnd > view.byteLength) return err("Truncated Air Wings terrain items");
  const legacySection = new Uint8Array(view.buffer, offset, legacyEnd - offset);
  const items = Array.from({ length: itemCount }, (_, index) => readItem(view, legacyEnd + index * itemSize));

  offset = itemsEnd;
  const fences: TerrainFence[] = [];
  const fenceCount = view.getUint32(32, true);
  for (let index = 0; index < fenceCount; index++) {
    if (offset + 4 > view.byteLength) return err("Truncated Air Wings fence header");
    const type = view.getUint16(offset, true);
    const count = view.getUint16(offset + 2, true);
    const end = offset + 4 + count * 8;
    if (end > view.byteLength) return err("Truncated Air Wings fence points");
    fences.push({ type, points: readPoints(view, offset + 4, count) });
    offset = end;
  }

  const splines: TerrainSpline[] = [];
  const splineCount = view.getUint32(28, true);
  for (let index = 0; index < splineCount; index++) {
    if (offset + 2 > view.byteLength) return err("Truncated Air Wings spline header");
    const pointCount = view.getUint16(offset, true);
    const placementOffset = offset + 2 + pointCount * 8;
    if (placementOffset + 2 > view.byteLength) return err("Truncated Air Wings spline points");
    const placementCount = view.getUint16(placementOffset, true);
    const placementStart = placementOffset + 2;
    const end = placementStart + placementCount * 32;
    if (end > view.byteLength) return err("Truncated Air Wings spline item placements");
    splines.push({
      points: readPoints(view, offset + 2, pointCount),
      items: Array.from({ length: placementCount }, (_, itemIndex) => {
        const start = placementStart + itemIndex * 32;
        return { ...readItem(view, start), placement: view.getFloat32(start + itemSize, true) };
      }),
    });
    offset = end;
  }
  if (offset !== view.byteLength) return err("Unexpected bytes after Air Wings terrain");
  return ok({ items, fences, splines, legacySection });
}

export function parseAirWingsTerrain(buffer: ArrayBuffer): Result<AirWingsTerrain, string> {
  const header = parseAirWingsTerrainHeader(buffer);
  if (header.isErr()) return err(header.error);
  if (buffer.byteLength < headerSize) return err("Truncated Air Wings terrain header");
  const view = new DataView(buffer);
  const width = view.getUint32(8, true);
  const height = view.getUint32(12, true);
  const tileSize = view.getFloat32(16, true);
  if (width < 1 || height < 1 || width * height > 1024 || !Number.isFinite(tileSize) || tileSize <= 0) {
    return err("Invalid Air Wings terrain dimensions");
  }

  const tiles = width * height;
  const elevationCount = (width * airWingsTilesPerSupertile + 1) * (height * airWingsTilesPerSupertile + 1);
  const idsOffset = headerSize + elevationCount * 4;
  let offset = idsOffset + tiles * 6;
  if (offset > view.byteLength) return err("Truncated Air Wings terrain grid");

  const elevations = new Float32Array(elevationCount);
  for (let index = 0; index < elevations.length; index++) {
    const elevation = view.getFloat32(headerSize + index * 4, true);
    if (!Number.isFinite(elevation)) return err("Invalid Air Wings terrain elevation");
    elevations[index] = elevation;
  }

  const textures: (Uint8Array | null)[] = [];
  for (let index = 0; index < tiles; index++) {
    const id = view.getUint16(idsOffset + index * 2, true);
    if (id === emptyTile) {
      textures.push(null);
      continue;
    }
    if (offset + textureSize > view.byteLength) return err("Truncated Air Wings supertile texture");
    textures.push(new Uint8Array(buffer, offset, textureSize));
    offset += textureSize;
  }
  return parseObjects(view, offset).map((objects) => ({
    ...header.value, ...objects, width, height, tileSize, textures, elevations,
  }));
}
