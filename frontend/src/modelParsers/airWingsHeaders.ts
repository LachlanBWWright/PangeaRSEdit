import { err, ok, type Result } from "neverthrow";

export interface AirWingsTerrainHeader {
  version: 1;
  sourceTexturePath: string;
}

export interface AirWingsSkeletonHeader {
  modelFileName: string;
}

function readHeaderString(buffer: ArrayBuffer, offset: number, limit: number): string {
  const bytes = new Uint8Array(buffer, offset, Math.min(limit, buffer.byteLength - offset));
  const end = bytes.indexOf(0);
  if (end < 1) return "";
  return new TextDecoder().decode(bytes.subarray(0, end));
}

/** Inspect the version 1 mobile terrain header without interpreting its payload as a resource fork. */
export function parseAirWingsTerrainHeader(buffer: ArrayBuffer): Result<AirWingsTerrainHeader, string> {
  if (buffer.byteLength <= 48 || new DataView(buffer).getUint32(0, true) !== 1) {
    return err("Unrecognized Air Wings terrain header");
  }
  const sourceTexturePath = readHeaderString(buffer, 48, 256);
  if (!/^\/[^\r\n]+\.psd$/i.test(sourceTexturePath)) {
    return err("Missing Air Wings terrain source texture path");
  }
  return ok({ version: 1, sourceTexturePath });
}

/** Inspect the mobile skeleton header and identify the sibling model it references. */
export function parseAirWingsSkeletonHeader(buffer: ArrayBuffer): Result<AirWingsSkeletonHeader, string> {
  if (buffer.byteLength <= 4 || new DataView(buffer).getUint32(0, true) !== 0x200) {
    return err("Unrecognized Air Wings skeleton header");
  }
  const modelFileName = readHeaderString(buffer, 4, 256);
  if (!/^[\w .-]+\.bg3d$/i.test(modelFileName)) {
    return err("Missing Air Wings skeleton model filename");
  }
  return ok({ modelFileName });
}
