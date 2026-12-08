import { expect, userEvent, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Game, OttoGlobals } from "@/data/globals/globals";
import { View } from "@/editor/viewEnum";
import { enableStoryScripting, GameEditorStory } from "@/storybook/actualEditorMenuStory";
import {
  buildScriptPackageZipAsync,
  createScriptWorkspaceContext,
  ensureScriptWorkspace,
  upsertScriptSourceFile,
} from "./scriptWorkspaceState";

enableStoryScripting();

const meta = {
  title: "Scripts/Sample Workflow",
  component: GameEditorStory,
  parameters: { layout: "fullscreen" },
  tags: ["test", "interaction"],
} satisfies Meta<typeof GameEditorStory>;

export default meta;
type Story = StoryObj<typeof meta>;

export const EditSampleAndReopenPackage: Story = {
  args: { game: Game.OTTO_MATIC, view: View.scripts },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await expect(await canvas.findByRole("tab", { name: "Overview" }, { timeout: 30_000 })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Open Scripts" })).not.toBeInTheDocument();

    const beacon = canvas.getByText("Hover Beacon", { exact: true }).parentElement;
    await expect(beacon).not.toBeNull();
    if (!beacon) return;
    await userEvent.click(within(beacon).getByRole("button", { name: "Load" }));
    await userEvent.click(canvas.getByRole("tab", { name: "Assignments" }));
    await expect(canvas.getAllByText("Hover Beacon").length).toBeGreaterThan(0);
    await userEvent.click(canvas.getByRole("combobox", { name: "Object script" }));
    const objectTemplate = body.getAllByRole("option")[0];
    await expect(objectTemplate).toBeDefined();
    if (!objectTemplate) return;
    await userEvent.click(objectTemplate);
    await userEvent.click(canvas.getByRole("button", { name: "Save Object" }));
    await expect(canvas.getAllByText("Hover Beacon").length).toBeGreaterThan(1);

    const replacement = canvas.getAllByRole("button", { name: "Replace selected native item" })[0];
    await expect(replacement).toBeDefined();
    if (!replacement) return;
    await userEvent.click(replacement);
    await expect((await canvas.findAllByRole("button", { name: "Restore native item" })).length).toBeGreaterThan(0);
    const collision = canvas.getAllByRole("combobox", { name: "Hover Beacon collision" })[0];
    await expect(collision).toBeDefined();
    if (!collision) return;
    await userEvent.click(collision);
    await userEvent.click(body.getByRole("option", { name: "Trigger box" }));
    const width = canvas.getAllByLabelText("Hover Beacon collision width")[0];
    await expect(width).toBeDefined();
    if (!width) return;
    await userEvent.clear(width);
    await userEvent.type(width, "2");
    await expect(width).toHaveValue(2);

    await userEvent.click(canvas.getByRole("tab", { name: "Code" }));
    const fileName = canvas.getByLabelText("Add file");
    await userEvent.clear(fileName);
    await userEvent.type(fileName, "workflow");
    await userEvent.click(canvas.getByRole("button", { name: "Add" }));
    await expect(canvas.getByRole("button", { name: /workflow\.lua/ })).toBeVisible();

    await userEvent.click(canvas.getByRole("tab", { name: "Preview and Export" }));
    await expect(canvas.getByRole("button", { name: "Preview with Scripts" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Download Script Package" })).toBeVisible();

    const importedWorkspace = upsertScriptSourceFile(
      ensureScriptWorkspace({}, createScriptWorkspaceContext(OttoGlobals, 1)),
      "Data/Scripts/src/imported.lua",
      "return { onFrame = function() end }",
    );
    const packageResult = await buildScriptPackageZipAsync(importedWorkspace);
    await expect(packageResult.isOk(), packageResult.isErr() ? packageResult.error : undefined).toBe(true);
    if (packageResult.isErr()) return;
    const packageBytes = new ArrayBuffer(packageResult.value.byteLength);
    new Uint8Array(packageBytes).set(packageResult.value);
    await userEvent.upload(
      canvas.getByLabelText("Upload Script Package"),
      new File([packageBytes], "reopen-workflow.zip", { type: "application/zip" }),
    );
    await userEvent.click(canvas.getByRole("tab", { name: "Code" }));
    await expect(await canvas.findByRole("button", { name: "imported.lua Saved" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "modules/imported.lua" })).toBeVisible();
  },
};
