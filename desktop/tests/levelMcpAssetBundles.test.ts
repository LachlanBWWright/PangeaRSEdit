import { describe, expect, it } from "vitest";
import type { PortableAssets } from "@pangea/desktop-contracts";
import { decodePortableAssets, encodeBinaryPreview, encodePortableAssets, encodedPortableAssetsSchema } from "../src/levelMcpAssetBundles.ts";

const bundle: PortableAssets = {
  version: 1,
  assets: [],
  files: [{ path: "Assets/Models/asset-1/model.glb", bytes: new Uint8Array([0, 1, 2, 255]) }],
  warnings: ["Texture was resized"],
};

describe("MCP asset bundle encoding", () => {
  it("round-trips file bytes through base64 without changing them", () => {
    const encoded = encodePortableAssets(bundle);
    const parsed = encodedPortableAssetsSchema.safeParse(encoded);
    expect(parsed.success).toBe(true);
    const decoded = decodePortableAssets(encoded);
    expect(decoded.isOk()).toBe(true);
    expect(decoded._unsafeUnwrap().files[0]?.bytes).toEqual(bundle.files[0]?.bytes);
    expect(decoded._unsafeUnwrap().warnings).toEqual(bundle.warnings);
  });

  it("rejects malformed base64 before any bytes are decoded", () => {
    const encoded = encodePortableAssets(bundle);
    const broken = { ...encoded, files: [{ path: "Assets/Models/a/model.glb", base64: "not base64!" }] };
    expect(encodedPortableAssetsSchema.safeParse(broken).success).toBe(false);
  });

  it.each(["../escape.glb", "/absolute.glb", "Assets\\model.glb", "Assets/../model.glb"])("rejects unsafe bundle path %s", (path) => {
    const encoded = encodePortableAssets(bundle);
    const decoded = decodePortableAssets({ ...encoded, files: [{ path, base64: "AAE=" }] });
    expect(decoded.isErr()).toBe(true);
  });

  it("encodes preview bytes and rejects non-binary values", () => {
    expect(encodeBinaryPreview(new Uint8Array([137, 80, 78, 71]))._unsafeUnwrap()).toEqual({ base64: "iVBORw==" });
    expect(encodeBinaryPreview({ bytes: [1] }).isErr()).toBe(true);
  });
});
