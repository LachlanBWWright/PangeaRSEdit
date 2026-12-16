import { describe, expect, it } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { ok, type Result } from "neverthrow";
import type { HostError, HostRequest } from "@pangea/desktop-contracts";
import { registerLevelMcpTools } from "../src/levelMcpTools.ts";

type Call = { request: HostRequest; writes: boolean };

type Respond = (request: HostRequest) => unknown;
const echo: Respond = (request) => ({ handled: request.operation });

async function connect(calls: Call[], respond: Respond = echo) {
  const server = new Server({ name: "test", version: "0.0.0" }, { capabilities: { tools: {} } });
  const host = (request: HostRequest, writes: boolean): Promise<Result<unknown, HostError>> => {
    calls.push({ request, writes });
    return Promise.resolve(ok(respond(request)));
  };
  registerLevelMcpTools(server, host, () => Promise.resolve(ok({ edited: true })));
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await server.connect(serverTransport);
  const client = new Client({ name: "test-client", version: "0.0.0" });
  await client.connect(clientTransport);
  return { client, close: () => client.close() };
}

describe("level MCP tool surface", () => {
  it("lists the lifecycle, geometry, object and asset tools with object input schemas", async () => {
    const { client, close } = await connect([]);
    const listed = await client.listTools();
    const names = listed.tools.map((tool) => tool.name);
    for (const name of [
      "open_project", "create_project", "copy_project",
      "list_level_geometry", "remove_level_geometry", "delete_custom_object_definition",
      "undo_model_asset", "duplicate_model_asset", "preview_model_asset", "undo_model_import",
      "export_asset_bundle", "import_asset_bundle", "import_reversible_asset_bundle",
    ]) expect(names).toContain(name);
    for (const tool of listed.tools) expect(tool.inputSchema.type).toBe("object");
    await close();
  });

  it("routes project lifecycle tools as guarded writes", async () => {
    const calls: Call[] = [];
    const { client, close } = await connect(calls);
    await client.callTool({ name: "open_project", arguments: { folder: "/projects/one" } });
    await client.callTool({ name: "create_project", arguments: { folder: "/projects/two", name: "Two", game: "OttoMatic" } });
    await client.callTool({ name: "copy_project", arguments: { folder: "/projects/three", revision: "rev-1" } });
    expect(calls.map((call) => [call.request.operation, call.writes])).toEqual([
      ["project.reopen", true], ["project.create", true], ["project.copy", true],
    ]);
    await close();
  });

  it("decodes base64 bundle files before the host receives them", async () => {
    const calls: Call[] = [];
    const { client, close } = await connect(calls);
    const result = await client.callTool({ name: "import_asset_bundle", arguments: {
      version: 1, assets: [], warnings: [], files: [{ path: "Assets/Models/a/model.glb", base64: "AAEC/w==" }],
    } });
    expect(result.isError).not.toBe(true);
    const request = calls[0]?.request;
    expect(request?.operation).toBe("assets.import-bundle");
    expect(calls[0]?.writes).toBe(true);
    if (request?.operation !== "assets.import-bundle") throw new Error("Expected a bundle import request");
    expect([...request.attachment.files[0]?.bytes ?? []]).toEqual([0, 1, 2, 255]);
    await close();
  });

  it("rejects bundle paths that escape the project before calling the host", async () => {
    const calls: Call[] = [];
    const { client, close } = await connect(calls);
    const result = await client.callTool({ name: "import_asset_bundle", arguments: {
      version: 1, assets: [], warnings: [], files: [{ path: "../escape.glb", base64: "AAEC/w==" }],
    } });
    expect(result.isError).toBe(true);
    expect(calls).toHaveLength(0);
    await close();
  });

  it("pages sprite and pack lists instead of returning whole collections", async () => {
    const many = Array.from({ length: 120 }, (_, index) => ({ index }));
    const { client, close } = await connect([], () => many);
    const sprites = await client.callTool({ name: "sprites", arguments: { action: "list", offset: 100 } });
    const packs = await client.callTool({ name: "packs", arguments: { action: "list", limit: 10 } });
    expect(sprites.content).toEqual([{ type: "text", text: JSON.stringify({ offset: 100, limit: 50, total: 120, items: many.slice(100) }) }]);
    expect(packs.content).toEqual([{ type: "text", text: JSON.stringify({ offset: 0, limit: 10, total: 120, items: many.slice(0, 10) }) }]);
    await close();
  });

  it("decodes base64 sprite files for commits and marks them as writes", async () => {
    const calls: Call[] = [];
    const { client, close } = await connect(calls);
    await client.callTool({ name: "sprites", arguments: {
      action: "commit", id: "6f1d3c2a-6c3b-4f5e-9a4b-1c2d3e4f5a6b", fingerprint: "a".repeat(64), revision: "rev-1",
      files: [{ path: "sprites/hero.png", base64: "iVBORw==" }], frames: [{ name: "idle", durationMs: 100 }],
    } });
    const request = calls[0]?.request;
    if (request?.operation !== "sprites.commit") throw new Error("Expected a sprite commit request");
    expect([...request.files[0]?.bytes ?? []]).toEqual([137, 80, 78, 71]);
    expect(calls[0]?.writes).toBe(true);
    await close();
  });

  it("passes pack paths through and guards pack mutations as writes", async () => {
    const calls: Call[] = [];
    const { client, close } = await connect(calls);
    const id = "a".repeat(64);
    await client.callTool({ name: "packs", arguments: { action: "open", file: "/packs/demo.pangeapack" } });
    await client.callTool({ name: "packs", arguments: { action: "import", id, folder: "/projects/imported" } });
    await client.callTool({ name: "packs", arguments: { action: "remove", id } });
    expect(calls.map((call) => [call.request.operation, call.writes])).toEqual([
      ["packs.open", false], ["packs.import", true], ["packs.remove", true],
    ]);
    await close();
  });

  it("rejects unknown sprite actions before calling the host", async () => {
    const calls: Call[] = [];
    const { client, close } = await connect(calls);
    const result = await client.callTool({ name: "sprites", arguments: { action: "delete", id: "x" } });
    expect(result.isError).toBe(true);
    expect(calls).toHaveLength(0);
    await close();
  });

  it("sends geometry removal to the editor bridge rather than the desktop host", async () => {
    const calls: Call[] = [];
    const { client, close } = await connect(calls);
    const result = await client.callTool({ name: "remove_level_geometry", arguments: {
      levelId: "level-one", revision: "rev-1", kind: "water", index: 0,
    } });
    expect(result.content).toEqual([{ type: "text", text: '{"edited":true}' }]);
    expect(calls).toHaveLength(0);
    await close();
  });
});
