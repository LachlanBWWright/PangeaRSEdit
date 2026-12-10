import { expect, test, type Locator, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { parseLifecycleTraceJSON } from "../../src/editor/utils/scriptRuntimeStatus";
import {
  buildScriptWorkspaceFromUI,
  clickPreviewButton,
  loadScriptSampleFromUI,
  openScriptWorkspace,
} from "./scriptWorkspaceTestHelpers";

const PREVIEW_TIMEOUT = 60_000;

async function expectPreviewStartup(
  page: Page,
  preview: Locator,
  status: "scripted" | "native",
  advanceIntro: boolean,
) {
  await expect(preview.getByText(/^Launching /)).toBeHidden({ timeout: PREVIEW_TIMEOUT });
  await expect.poll(async () => {
    const runtimeStatus = await page.evaluate(() => {
      const call = window.Module?.ccall;
      if (!call) return null;
      return {
        trace: call("PangeaScript_GetStatusLifecycleTraceJSON", "string", [], []),
        bundleLoaded: call("PangeaScript_GetStatusBundleLoaded", "boolean", [], []),
      };
    });
    const trace = parseLifecycleTraceJSON(runtimeStatus?.trace).unwrapOr(null);
    const milestones = trace?.entries.filter(({ eventId }) =>
      eventId === "levelLoad" || eventId === "levelStart",
    ).slice(0, 2).map(({ eventId, status: code }) => ({ eventId, code }));
    if (advanceIntro && !milestones?.some(({ eventId }) => eventId === "levelStart")) {
      await preview.locator("canvas").press("Enter", { delay: 100 });
    }
    return { milestones, bundleLoaded: runtimeStatus?.bundleLoaded };
  }, { timeout: PREVIEW_TIMEOUT }).toEqual({
    milestones: [
      { eventId: "levelLoad", code: status === "scripted" ? 0 : 2 },
      { eventId: "levelStart", code: status === "scripted" ? 0 : 2 },
    ],
    bundleLoaded: status === "scripted",
  });
}

export async function runScriptPackageRoundTrip(
  page: Page,
  card: Locator,
  levelFiles: readonly string[],
  { advanceIntro = false }: { advanceIntro?: boolean } = {},
): Promise<void> {
  test.setTimeout(240_000);
  await card.locator('input[type="file"]').setInputFiles([...levelFiles]);
  const levelActions = page
    .locator("summary")
    .filter({ hasText: "Level Actions" })
    .or(page.getByRole("button", { name: "Level Actions", exact: true }));
  await expect(levelActions).toBeVisible({ timeout: 30_000 });
  await page.getByRole("tab", { name: "Scripts", exact: true }).click();
  let dialog = await openScriptWorkspace(page);
  await loadScriptSampleFromUI(dialog);
  await buildScriptWorkspaceFromUI(dialog);

  const downloadLevelVariant = async (name: string, pattern: RegExp): Promise<void> => {
    const downloadPromise = page.waitForEvent("download", { timeout: 15_000 });
    await dialog.getByRole("button", { name, exact: true }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(pattern);
  };
  await downloadLevelVariant("Export extended level", /^extended-level-.*\.zip$/);
  await downloadLevelVariant(
    "Export without scripts",
    /^original-level-.*\.zip$/,
  );

  const downloadPromise = page.waitForEvent("download", { timeout: 15_000 });
  await dialog.getByRole("button", { name: "Export script package", exact: true }).click();
  const download = await downloadPromise;
  const packagePath = await download.path();
  expect(packagePath).not.toBeNull();
  if (packagePath === null) return;
  await dialog
    .getByLabel("Upload Script Package", { exact: true })
    .setInputFiles({
      name: download.suggestedFilename(),
      mimeType: "application/zip",
      buffer: await readFile(packagePath),
    });
  await expect(page.getByText(/Imported /)).toBeVisible({ timeout: 30_000 });

  await page.keyboard.press("Escape");
  await page.getByRole("tab", { name: "Scripts", exact: true }).click();
  dialog = await openScriptWorkspace(page);
  await buildScriptWorkspaceFromUI(dialog);

  let startupLogs = 0;
  page.on("console", (message) => {
    if (message.text().includes("LEVEL_EDITOR_SCRIPTING: start hook fired")) {
      startupLogs += 1;
    }
  });
  await dialog.getByRole("button", { name: "Test with scripts", exact: true }).click();
  const previewDialog = page.getByRole("dialog").last();
  await expect(
    previewDialog.getByRole("button", { name: "Launch Game", exact: true }),
  ).toBeVisible({ timeout: PREVIEW_TIMEOUT });
  await previewDialog.getByRole("button", { name: "Launch Game", exact: true }).click();
  await expect(
    previewDialog.getByRole("button", { name: "Reload Game", exact: true }),
  ).toBeVisible({ timeout: PREVIEW_TIMEOUT });
  await expect(previewDialog.getByText("ACTIVE", { exact: true })).toBeVisible({
    timeout: PREVIEW_TIMEOUT,
  });
  await expect(previewDialog.getByText("LOADED", { exact: true })).toHaveCount(2);
  await expectPreviewStartup(page, previewDialog, "scripted", advanceIntro);
  await expect.poll(() => startupLogs, { timeout: 30_000 }).toBeGreaterThan(0);
  const startupLogsBeforeReload = startupLogs;
  await clickPreviewButton(page, previewDialog, "Reload Game");
  await expect(previewDialog.getByText("ACTIVE", { exact: true })).toBeVisible({
    timeout: PREVIEW_TIMEOUT,
  });
  await expect(previewDialog.getByText("LOADED", { exact: true })).toHaveCount(2);
  await expectPreviewStartup(page, previewDialog, "scripted", advanceIntro);
  await expect.poll(() => startupLogs, { timeout: 30_000 }).toBeGreaterThan(startupLogsBeforeReload);
  const previewTitle = await previewDialog.getByRole("heading").innerText();
  const scriptedStartupLogs = startupLogs;
  await clickPreviewButton(page, previewDialog, "Close");
  await expect(previewDialog).toBeHidden();
  const editorLevelActions = page
    .locator("summary")
    .filter({ hasText: "Level Actions" })
    .or(page.getByRole("button", { name: "Level Actions", exact: true }));
  if (!(await editorLevelActions.isVisible())) {
    const itemsTab = page.getByRole("tab", { name: "Items", exact: true });
    if (await itemsTab.isVisible()) {
      await itemsTab.click();
    }
  }
  await expect(editorLevelActions).toBeVisible({ timeout: 30_000 });
  await editorLevelActions.click();
  await page.getByRole("menuitem", { name: "Preview in Game (no scripts)", exact: true }).click();
  const nativePreviewDialog = page.getByRole("dialog").last();
  await expect(nativePreviewDialog.getByRole("heading")).toHaveText(previewTitle, { timeout: PREVIEW_TIMEOUT });
  await nativePreviewDialog.getByRole("button", { name: "Launch Game", exact: true }).click({ timeout: PREVIEW_TIMEOUT });
  await expect(
    nativePreviewDialog.getByRole("button", { name: "Reload Game", exact: true }),
  ).toBeVisible({ timeout: PREVIEW_TIMEOUT });
  await expectPreviewStartup(page, nativePreviewDialog, "native", advanceIntro);
  await clickPreviewButton(page, nativePreviewDialog, "Reload Game");
  await expect(
    nativePreviewDialog.getByRole("button", { name: "Reload Game", exact: true }),
  ).toBeVisible({ timeout: PREVIEW_TIMEOUT });
  await expectPreviewStartup(page, nativePreviewDialog, "native", advanceIntro);
  expect(startupLogs).toBe(scriptedStartupLogs);
  await clickPreviewButton(page, nativePreviewDialog, "Close");
  await expect(nativePreviewDialog).toBeHidden();
}
