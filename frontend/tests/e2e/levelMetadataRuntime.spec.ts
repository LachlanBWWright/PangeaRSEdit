import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { loadBytesFromJson, saveToJson } from "@lachlanbwwright/rsrcdump-ts";
import { Result } from "neverthrow";
import { z } from "zod";

const rawForkResult = z.object({ ok: z.literal(true), value: z.string() });
const rawFork = z.record(z.string(), z.unknown());
const desertFork = new URL("../../public/assets/croMag/terrain/StoneAge_Desert.ter.rsrc", import.meta.url);

for (const { game, indentation, expected } of [
  { game: "cromag", indentation: 0, expected: "disabled" },
  { game: "cromag", indentation: 2, expected: "disabled" },
  { game: "bugdom2", indentation: 2, expected: "enabled" },
]) {
  test(`Cro-Mag race scoring is ${expected} with ${game} metadata and indentation ${indentation}`, async ({ page }) => {
    test.setTimeout(60_000);
    const asset = Uint8Array.from(await readFile(desertFork));
    const decoded = rawForkResult.safeParse(await saveToJson(asset));
    expect(decoded.success, "Could not decode the Desert resource fork").toBe(true);
    if (!decoded.success) return;
    const parsed = Result.fromThrowable(() => JSON.parse(decoded.data.value))();
    expect(parsed.isOk(), "Desert resource fork JSON could not be read").toBe(true);
    if (parsed.isErr()) return;
    const fork = rawFork.safeParse(parsed.value);
    expect(fork.success, "Desert resource fork has an invalid shape").toBe(true);
    if (!fork.success) return;
    const json = JSON.stringify({
      schemaVersion: 1, game, identity: "Desert Override", properties: { "track.mode": "battle" },
    }, null, indentation);
    const bytes = loadBytesFromJson({
      ...fork.data,
      Meta: { 1000: { name: "Level Metadata", order: 0, data: Buffer.from(json).toString("hex") } },
    });
    expect(bytes.ok, bytes.ok ? "" : String(bytes.error)).toBe(true);
    if (!bytes.ok) return;

    // Pause the shell's script load to install the same pre-main VFS override as editor preview.
    const scriptRoute = "**/CroMagRally.js";
    await page.route(scriptRoute, (route) => route.fulfill({ body: "", contentType: "text/javascript" }));
    await page.goto("generated/pangea-ports/wasm/cromagrally/CroMagRally.html?track=1&car=1");
    await page.unroute(scriptRoute);
    const prepared = await page.evaluate((resource) => {
      const module = window.Module;
      if (!module) return false;
      const initialized = module.onRuntimeInitialized;
      module.onRuntimeInitialized = () => {
        module.FS?.writeFile("/Data/Terrain/StoneAge_Desert.ter.rsrc", Uint8Array.from(resource));
        initialized?.();
      };
      return true;
    }, Array.from(bytes.value));
    expect(prepared).toBe(true);

    const reports: string[] = [];
    page.on("console", (message) => {
      if (message.text().includes("metadata race scoring")) reports.push(message.text());
    });
    await page.addScriptTag({ url: new URL("CroMagRally.js", page.url()).href });
    await page.waitForFunction(() => window.Module?.calledRun === true &&
      window.Module.ccall?.("PangeaScript_IsEnabled", "boolean", [], []) === true);
    const status = await page.evaluate(() => {
      const module = window.Module;
      if (!module?.FS || !module.ccall) return -1;
      module.FS.writeFile("/Data/metadata-probe.lua", new TextEncoder().encode(`
        local entry = {}
        local reported = false
        function entry.onRaceFrame()
          local player = pangea.player.get(0)
          if reported or not player then return end
          reported = true
          pangea.log.info("metadata race scoring " .. (player.lapNum == nil and "disabled" or "enabled"))
        end
        return entry
      `));
      return module.ccall("PangeaScript_SetStartupScript", "number", ["string"], ["Data/metadata-probe.lua"]);
    });
    expect(status).toBe(0);
    await expect.poll(() => reports.join("\n"), { timeout: 35_000 }).toContain(`metadata race scoring ${expected}`);
  });
}
