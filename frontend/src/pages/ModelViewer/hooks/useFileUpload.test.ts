import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { join } from "path";
import { parseGlbImportResult } from "./useFileUpload";
import { parseSkeletonRsrc } from "@/modelParsers/skeletonRsrc/parseSkeletonRsrcTS";
import { parseBG3DWithSkeletonResource } from "@/modelParsers/bg3dWithSkeleton";

const ottoSkeleton = join(__dirname, "../../../../public/games/ottomatic/skeletons");

function bufferFromFile(filePath: string): ArrayBuffer {
  const buf = readFileSync(filePath);
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
}

describe("GLB import parsing", () => {
  it("falls back to direct BG3D parsing when no skeleton bytes are preserved", async () => {
    const bg3dBuffer = bufferFromFile(join(ottoSkeleton, "Otto.bg3d"));
    const result = await parseGlbImportResult({
      type: "glb-to-bg3d",
      result: bg3dBuffer,
    });

    expect(result.isOk()).toBe(true);
    if (result.isErr()) {
      expect.fail(String(result.error));
    }
    expect(result.value.skeleton).toBeUndefined();
  });

  it("prefers parsed GLB data when provided", async () => {
    const bg3dBuffer = bufferFromFile(join(ottoSkeleton, "Otto.bg3d"));
    const skeletonBuffer = bufferFromFile(join(ottoSkeleton, "Otto.skeleton.rsrc"));

    const skeletonResource = await parseSkeletonRsrc(skeletonBuffer);
    const parsed = parseBG3DWithSkeletonResource(bg3dBuffer, skeletonResource);
    expect(parsed.isOk()).toBe(true);
    if (parsed.isErr()) {
      expect.fail(String(parsed.error));
    }

    const result = await parseGlbImportResult({
      type: "glb-to-bg3d",
      result: bg3dBuffer,
      parsed: parsed.value,
    });

    expect(result.isOk()).toBe(true);
    if (result.isErr()) {
      expect.fail(String(result.error));
    }

    expect(result.value.skeleton).toBeDefined();
  });
});
