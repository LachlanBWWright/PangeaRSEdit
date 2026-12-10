import {
  test,
  expect,
  type Locator,
  type Download,
  type Page,
} from "@playwright/test";
import { Buffer } from "node:buffer";
import path from "node:path";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { runScriptPackageRoundTrip } from "./scriptPackageRoundTrip";
import { runScriptRuntimeTraceback } from "./scriptRuntimeTraceback";
import { openScriptWorkspace, loadScriptSampleFromUI, buildScriptWorkspaceFromUI, createScriptObjectFromUI } from "./scriptWorkspaceTestHelpers";
import { openScriptObjectAuthoringGame, runScriptObjectAuthoringRoundTrip } from "./scriptObjectAuthoringRoundTrip";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const nanosaurLevelPath = path.resolve(
  __dirname,
  "../../public/assets/nanosaur/terrain/Level1.ter",
);
const nanosaurTexturePath = path.resolve(
  __dirname,
  "../../public/assets/nanosaur/terrain/Level1.trt",
);

function nanosaurCard(page: Page): Locator {
  return page
    .locator("div.bg-gray-800")
    .filter({
      has: page.getByRole("heading", { name: "Nanosaur", exact: true }),
    })
    .first();
}

function levelActionsSummary(page: Page): Locator {
  return page
    .locator("summary")
    .filter({ hasText: "Level Actions" })
    .or(page.getByRole("button", { name: "Level Actions", exact: true }));
}

async function uploadNanosaurLevelFiles(page: Page): Promise<void> {
  const card = nanosaurCard(page);
  const input = card.locator('input[type="file"]');
  await input.setInputFiles([nanosaurLevelPath, nanosaurTexturePath]);
}

test.describe("Nanosaur level editor", () => {
  test("creates, places, edits, and reopens a Nanosaur scripted object", async ({ page }) => {
    test.setTimeout(90_000);
    await openScriptObjectAuthoringGame(page, "Nanosaur");
    await runScriptObjectAuthoringRoundTrip(page, nanosaurCard(page), [nanosaurLevelPath, nanosaurTexturePath], "Nanosaur Test Object");
  });

  test("parses uploaded nanosaur level and enables editor actions", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Nanosaur", exact: true }),
    ).toBeVisible();

    await uploadNanosaurLevelFiles(page);

    await expect(levelActionsSummary(page)).toBeVisible({
      timeout: 30000,
    });

    await expect(page.getByText("Failed to parse level data")).toHaveCount(0);
    await expect(page.getByText("Failed to load textures")).toHaveCount(0);
  });

  test("downloads nanosaur terrain and texture files", async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Nanosaur", exact: true }),
    ).toBeVisible();

    await uploadNanosaurLevelFiles(page);

    await expect(levelActionsSummary(page)).toBeVisible({
      timeout: 30000,
    });

    const downloads: Download[] = [];
    page.on("download", (download) => {
      downloads.push(download);
    });

    await levelActionsSummary(page).click();
    await page
      .getByRole("menuitem", { name: "Download Level", exact: true })
      .click();

    await expect
      .poll(() => downloads.length, {
        timeout: 10000,
      })
      .toBeGreaterThanOrEqual(2);

    const suggestedNames = downloads.map((download) =>
      download.suggestedFilename(),
    );
    expect(suggestedNames.some((name) => name.endsWith(".ter"))).toBeTruthy();
    expect(suggestedNames.some((name) => name.endsWith(".trt"))).toBeTruthy();
  });

  test("round-trips the downloaded nanosaur level through the production uploader", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Nanosaur", exact: true }),
    ).toBeVisible();

    await uploadNanosaurLevelFiles(page);
    await expect(levelActionsSummary(page)).toBeVisible({ timeout: 30000 });

    const downloads: Download[] = [];
    page.on("download", (download) => {
      downloads.push(download);
    });
    await levelActionsSummary(page).click();
    await page
      .getByRole("menuitem", { name: "Download Level", exact: true })
      .click();
    await expect
      .poll(() => downloads.length, { timeout: 10000 })
      .toBe(2);

    const uploadedFiles: {
      name: string;
      mimeType: string;
      buffer: Buffer;
    }[] = [];
    for (const download of downloads) {
      const downloadPath = await download.path();
      expect(downloadPath).not.toBeNull();
      if (downloadPath === null) {
        return;
      }
      uploadedFiles.push({
        name: download.suggestedFilename(),
        mimeType: "application/octet-stream",
        buffer: Buffer.from(await readFile(downloadPath)),
      });
    }

    await page.reload();
    await expect(
      page.getByRole("heading", { name: "Nanosaur", exact: true }),
    ).toBeVisible();
    await nanosaurCard(page)
      .locator('input[type="file"]')
      .setInputFiles(uploadedFiles);
    await expect(levelActionsSummary(page)).toBeVisible({ timeout: 30000 });
    await expect(page.getByText("Failed to parse level data")).toHaveCount(0);
    await expect(page.getByText("Failed to load textures")).toHaveCount(0);
  });

  test("exports the production scripting packages from the Scripts workspace", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await page.addInitScript(() => {
      window.localStorage.setItem(
        "pangea-feature-flags",
        JSON.stringify({
          scripting: true,
          multiplayer: false,
          itemModelMappingPreview: false,
        }),
      );
    });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Nanosaur", exact: true }),
    ).toBeVisible();

    await uploadNanosaurLevelFiles(page);
    await expect(levelActionsSummary(page)).toBeVisible({ timeout: 30000 });

    await page.getByRole("tab", { name: "Scripts", exact: true }).click();
    const dialog = await openScriptWorkspace(page);
    await loadScriptSampleFromUI(dialog);
    await buildScriptWorkspaceFromUI(dialog);

    const downloadArchive = async (name: string): Promise<Download> => {
      const downloadPromise = page.waitForEvent("download", { timeout: 15000 });
      await dialog.getByRole("button", { name, exact: true }).click();
      return downloadPromise;
    };

    const extendedDownload = await downloadArchive("Export extended level");
    expect(extendedDownload.suggestedFilename()).toMatch(
      /^extended-level-.*\.zip$/,
    );
    const originalDownload = await downloadArchive(
      "Export without scripts",
    );
    expect(originalDownload.suggestedFilename()).toMatch(
      /^original-level-.*\.zip$/,
    );
    const scriptDownload = await downloadArchive("Export script package");
    const scriptPackageFilename = scriptDownload.suggestedFilename();
    expect(scriptPackageFilename).toMatch(/-scripts\.zip$/);
    const scriptPackagePath = await scriptDownload.path();
    const scriptPackageBytes = await readFile(scriptPackagePath);
    await dialog
      .getByLabel("Upload Script Package", { exact: true })
      .setInputFiles({
        name: scriptPackageFilename,
        mimeType: "application/zip",
        buffer: scriptPackageBytes,
      });
    await expect(page.getByText(/Imported /)).toBeVisible({ timeout: 30000 });
  });

  test("runs the uploaded Nanosaur level through scripted and native previews", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await page.addInitScript(() => {
      window.localStorage.setItem(
        "pangea-feature-flags",
        JSON.stringify({
          scripting: true,
          multiplayer: false,
          itemModelMappingPreview: false,
        }),
      );
    });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Nanosaur", exact: true }),
    ).toBeVisible({ timeout: 30_000 });
    await runScriptPackageRoundTrip(page, nanosaurCard(page), [
      nanosaurLevelPath,
      nanosaurTexturePath,
    ]);
  });

  test("renders production source-validation diagnostics after editing a script", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await page.addInitScript(() => {
      window.localStorage.setItem(
        "pangea-feature-flags",
        JSON.stringify({
          scripting: true,
          multiplayer: false,
          itemModelMappingPreview: false,
        }),
      );
    });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Nanosaur", exact: true }),
    ).toBeVisible({ timeout: 30000 });
    await uploadNanosaurLevelFiles(page);
    await expect(levelActionsSummary(page)).toBeVisible({ timeout: 30000 });
    await page.getByRole("tab", { name: "Scripts", exact: true }).click();
    const dialog = await openScriptWorkspace(page);
    await loadScriptSampleFromUI(dialog);
    await dialog.getByRole("button", { name: "Lua source", exact: true }).click();
    await dialog.getByRole("button", { name: "user.lua", exact: true }).click();

    const editorDialog = dialog;
    await editorDialog.locator(".monaco-editor").click();
    await page.keyboard.press("Control+A");
    await page.keyboard.insertText("function onUnsupportedHook(ctx)\nend");
    await editorDialog.getByRole("button", { name: "Save source", exact: true }).click();
    await expect(editorDialog.getByText(/Hook 'onUnsupportedHook' is not supported/)).toBeVisible();
    await expect(editorDialog.getByRole("button", { name: "Save source", exact: true })).toBeDisabled();
    await buildScriptWorkspaceFromUI(dialog);
  });

  test("creates and validates a custom object through the production workspace", async ({
    page,
  }) => {
    test.setTimeout(90000);
    await page.addInitScript(() => {
      window.localStorage.setItem(
        "pangea-feature-flags",
        JSON.stringify({
          scripting: true,
          multiplayer: false,
          itemModelMappingPreview: false,
        }),
      );
    });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Nanosaur", exact: true }),
    ).toBeVisible({ timeout: 30000 });

    await uploadNanosaurLevelFiles(page);
    await expect(levelActionsSummary(page)).toBeVisible({ timeout: 30000 });
    await page.getByRole("tab", { name: "Scripts", exact: true }).click();
    const workspace = await openScriptWorkspace(page);
    await createScriptObjectFromUI(page, workspace, "Nanosaur Test Object");
    await page.getByRole("tab", { name: "Items", exact: true }).click();
    await expect(page.getByText("Scripted items", { exact: true })).toBeVisible();
    await page.getByText("Select a scripted item", { exact: true }).click();
    await page
      .getByRole("option", { name: "Nanosaur Test Object", exact: true })
      .click();
    await page.waitForTimeout(250);
    const editorCanvas = page.locator("canvas").last();
    await expect(editorCanvas).toBeVisible();
    await editorCanvas.click({ position: { x: 600, y: 140 } });
    await editorCanvas.click({ position: { x: 600, y: 140 } });
    await expect(page.locator("#scripted-item-x")).toBeVisible();
    await page.locator("#scripted-item-x").fill("240");
    await expect(page.locator("#scripted-item-x")).toHaveValue("240");

    await page.getByRole("tab", { name: "Scripts", exact: true }).click();
    const reopenedWorkspace = await openScriptWorkspace(page);
    await reopenedWorkspace.getByRole("button", { name: "Objects", exact: true }).click();
    await expect(reopenedWorkspace.getByText("Nanosaur Test Object", { exact: true }).first()).toBeVisible();

    await buildScriptWorkspaceFromUI(reopenedWorkspace);

    await reopenedWorkspace
      .getByRole("button", { name: "Test with scripts", exact: true })
      .click();
    const previewDialog = page.getByRole("dialog").last();
    await expect(
      previewDialog.getByRole("heading", {
        name: /Preview in Nanosaur/i,
      }),
    ).toBeVisible({ timeout: 30000 });
    await previewDialog
      .getByRole("button", { name: "Launch Game", exact: true })
      .click();
    await expect(
      previewDialog.getByRole("button", { name: "Reload Game", exact: true }),
    ).toBeVisible({ timeout: 30000 });
    await expect(previewDialog.getByText("Host Status:", { exact: true })).toBeVisible({
      timeout: 30000,
    });
    await expect(previewDialog.getByText("ACTIVE", { exact: true })).toBeVisible({
      timeout: 30000,
    });
    await expect(previewDialog.getByText("LOADED", { exact: true })).toHaveCount(2);
    await previewDialog.getByRole("button", { name: "Reload Game", exact: true }).click();
    await expect(previewDialog.getByText("ACTIVE", { exact: true })).toBeVisible({ timeout: 30000 });
    await expect(previewDialog.getByText("LOADED", { exact: true })).toHaveCount(2);
  });

  test("surfaces a production Lua runtime traceback in Nanosaur", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await page.addInitScript(() => {
      window.localStorage.setItem(
        "pangea-feature-flags",
        JSON.stringify({
          scripting: true,
          multiplayer: false,
          itemModelMappingPreview: false,
        }),
      );
    });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Nanosaur", exact: true }),
    ).toBeVisible({ timeout: 30_000 });
    await runScriptRuntimeTraceback(
      page,
      nanosaurCard(page),
      [nanosaurLevelPath, nanosaurTexturePath],
      "nanosaur production traceback regression",
    );
  });
});
