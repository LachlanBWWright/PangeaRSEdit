import { randomBytes, randomInt } from "node:crypto";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { Result } from "neverthrow";
import { z } from "zod";
import { expect, test } from "./desktopFixture.ts";

const token = randomBytes(32).toString("hex");
const port = randomInt(20000, 60000);
const endpoint = new URL(`http://127.0.0.1:${port}/mcp`);
const previousToken = process.env.PANGEA_MCP_TOKEN;
const previousPort = process.env.PANGEA_MCP_PORT;

test.beforeAll(() => {
  process.env.PANGEA_MCP_TOKEN = token;
  process.env.PANGEA_MCP_PORT = String(port);
});

test.afterAll(() => {
  if (previousToken === undefined) delete process.env.PANGEA_MCP_TOKEN;
  else process.env.PANGEA_MCP_TOKEN = previousToken;
  if (previousPort === undefined) delete process.env.PANGEA_MCP_PORT;
  else process.env.PANGEA_MCP_PORT = previousPort;
});

async function callTool<T>(client: Client, schema: z.ZodType<T>, name: string, args: Record<string, unknown> = {}) {
  const result = await client.callTool({ name, arguments: args });
  expect(result.isError, JSON.stringify(result.content)).not.toBe(true);
  const text = z.array(z.object({ type: z.literal("text"), text: z.string() })).safeParse(result.content);
  if (!text.success || !text.data[0]) return undefined;
  const body = text.data[0].text;
  const json = Result.fromThrowable((): unknown => JSON.parse(body), () => "Invalid tool response")();
  if (json.isErr()) return undefined;
  const parsed = schema.safeParse(json.value);
  expect(parsed.success).toBe(true);
  return parsed.success ? parsed.data : undefined;
}

test("authenticated MCP client creates and edits a saved level through the Electron renderer", async ({ desktop }) => {
  const { application, folder, page } = desktop;
  const unauthenticated = await fetch(endpoint);
  expect(unauthenticated.status).toBe(401);
  const untrustedOrigin = await fetch(endpoint, { headers: { origin: "https://example.test", authorization: `Bearer ${token}` } });
  expect(untrustedOrigin.status).toBe(403);
  await application.evaluate(({ dialog }, selectedFolder) => {
    dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [selectedFolder] });
  }, folder);
  await page.getByRole("button", { name: "Project menu", exact: true }).click();
  await page.getByRole("menuitem", { name: /New Project/ }).click();
  await page.getByLabel("Name", { exact: true }).fill("MCP test project");
  await page.getByRole("button", { name: "Choose folder and create" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(page.getByRole("button", { name: "Project menu", exact: true })).toContainText("MCP test project");

  const client = new Client({ name: "desktop-mcp-test", version: "1.0.0" });
  const transport = new StreamableHTTPClientTransport(endpoint, { requestInit: { headers: { Authorization: `Bearer ${token}` } } });
  await client.connect(transport);
  try {
    expect((await client.listTools()).tools.map((tool) => tool.name)).toContain("create_level");
    const snapshot = await callTool(client, z.object({ revision: z.string() }), "inspect_project");
    expect(snapshot).toBeDefined();
    if (!snapshot) return;
    const authoring = await callTool(client, z.object({ defaultDimensions: z.object({ width: z.number(), height: z.number() }) }),
      "describe_level_authoring", snapshot);
    expect(authoring).toBeDefined();
    if (!authoring) return;
    const levelResult = z.object({ revision: z.string(), level: z.object({ id: z.string(), name: z.string() }) });
    const created = await callTool(client, levelResult, "create_level",
      { ...snapshot, ...authoring.defaultDimensions, name: "Agent terrain", baseLevel: 0 });
    expect(created?.level.name).toBe("Agent terrain");
    if (!created) return;
    const target = { revision: created.revision, levelId: created.level.id };
    const edited = await callTool(client, levelResult, "edit_terrain_heights", { ...target, vertices: [{ index: 0, height: 42 }] });
    expect(edited?.revision).not.toBe(created.revision);
    if (!edited) return;
    const stale = await client.callTool({ name: "edit_terrain_heights", arguments: { ...target, vertices: [{ index: 0, height: 50 }] } });
    expect(stale.isError).toBe(true);
    const current = { ...target, revision: edited.revision };
    const heights = await callTool(client, z.object({ heights: z.array(z.number()) }), "read_terrain_heights", { ...current, count: 1 });
    expect(heights?.heights).toEqual([42]);
    const scripted = await callTool(client, levelResult, "edit_lua_source", {
      ...current, path: "Data/Scripts/src/mcp-example.lua", source: "return { Beacon = { onUpdate = function() end } }",
    });
    expect(scripted).toBeDefined();
    if (!scripted) return;
    const file = await callTool(client, z.object({ content: z.string() }), "read_lua_source", {
      ...current, revision: scripted.revision, path: "Data/Scripts/src/mcp-example.lua",
    });
    expect(file?.content).toContain("onUpdate = function");
    const defined = await callTool(client, levelResult, "define_custom_object", {
      ...current, revision: scripted.revision,
      definition: { id: "beacon", label: "Beacon", sourceFilePath: "Data/Scripts/src/mcp-example.lua", exportName: "Beacon",
        tags: [], compatibility: "preview-ready", description: "MCP test object" },
    });
    expect(defined).toBeDefined();
    if (!defined) return;
    const placed = await callTool(client, levelResult, "place_custom_object", {
      ...current, revision: defined.revision, objectId: "beacon", label: "Test Beacon", position: { x: 100, y: 0, z: 100 },
    });
    expect(placed).toBeDefined();
    if (!placed) return;
    const placedState = z.object({ bindings: z.object({ customPlacements: z.array(z.object({ objectId: z.string(), label: z.string() })) }) });
    const inspected = await callTool(client, placedState, "inspect_level", { ...current, revision: placed.revision });
    expect(inspected?.bindings.customPlacements).toContainEqual({ objectId: "beacon", label: "Test Beacon" });
    const texture = await callTool(client, z.object({ png: z.base64() }), "read_level_texture", {
      ...current, revision: placed.revision, index: 0,
    });
    expect(texture).toBeDefined();
    if (!texture) return;
    const replaced = await callTool(client, levelResult, "replace_level_texture", {
      ...current, revision: placed.revision, index: 0, png: texture.png,
    });
    expect(replaced).toBeDefined();
    if (!replaced) return;
    const fenced = await callTool(client, levelResult, "add_level_geometry", {
      ...current, revision: replaced.revision, kind: "fence", points: [{ x: 64, z: 64 }, { x: 128, z: 128 }],
    });
    expect(fenced).toBeDefined();
    if (!fenced) return;
    const state = await callTool(client, z.object({ geometryCounts: z.object({ fences: z.number() }) }),
      "inspect_level", { ...current, revision: fenced.revision });
    expect(state?.geometryCounts.fences).toBe(1);
    const validated = await callTool(client, z.object({ valid: z.boolean() }),
      "validate_level", { ...current, revision: fenced.revision });
    expect(validated?.valid).toBe(true);
  } finally {
    await client.close();
  }
});
