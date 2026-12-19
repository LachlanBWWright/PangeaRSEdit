export interface MapPoint {
  readonly x: number;
  readonly z: number;
}

export type MapSelectionEntryPoints = readonly MapPoint[];

/** Pangea shape resources store nubs as `[x, z]` tuples. */
export function tupleToMapPoint([x, z]: readonly [number, number]): MapPoint {
  return { x, z };
}

export function mapCentroid(points: readonly MapPoint[]): MapPoint | null {
  if (points.length === 0) return null;
  const sum = points.reduce((total, point) => ({ x: total.x + point.x, z: total.z + point.z }), { x: 0, z: 0 });
  return { x: Math.round(sum.x / points.length), z: Math.round(sum.z / points.length) };
}

/**
 * Placed objects are listed by what they are and where they sit because their
 * storage order has no gameplay effect, so an index would only be noise.
 */
export function describeMapEntry(name: string, points: readonly MapPoint[]): string {
  const centre = mapCentroid(points);
  return centre ? `${name} · near (${centre.x}, ${centre.z})` : name;
}

/** Path points are numbered from 1 because their order defines the shape. */
export function describePathPoint(index: number): string {
  return `Point ${index + 1}`;
}
