import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Game } from "@/data/globals/globals";
import { View } from "@/editor/viewEnum";
import { enableStoryScripting, GameEditorStory } from "@/storybook/actualEditorMenuStory";

enableStoryScripting();

const meta = {
  title: "Scripts/Level Authoring",
  component: GameEditorStory,
  parameters: { layout: "fullscreen" },
  tags: ["test", "interaction"],
} satisfies Meta<typeof GameEditorStory>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CreateObjectWithNewScript: Story = {
  args: { game: Game.OTTO_MATIC, view: View.scripts },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(await canvas.findByRole("tab", { name: "Assignments" }, { timeout: 30_000 }));
    const script = canvas.getByRole("combobox", { name: "Object script" });
    const createScript = canvas.getByRole("button", { name: "Create object script" });

    for (const name of ["Patrol Logic", "Pickup Logic"]) {
      await userEvent.click(createScript);
      const dialog = body.getByRole("dialog", { name: "Create Script" });
      const form = within(dialog);
      const scriptName = form.getByLabelText("Name", { exact: true });
      await userEvent.clear(scriptName);
      await userEvent.type(scriptName, name);
      await userEvent.click(form.getByRole("button", { name: "Create Script" }));
      await expect(dialog).not.toBeInTheDocument();
      await expect(script).toHaveTextContent(name);
    }

    const objectName = canvas.getByLabelText("Object name");
    await userEvent.clear(objectName);
    await userEvent.type(objectName, "Pickup Beacon");
    await userEvent.click(canvas.getByRole("button", { name: "Save Object" }));
    await expect(canvas.getByRole("combobox", { name: "Pickup Beacon visual type" })).toBeVisible();
    await expect(canvas.getByText(/\/objects\/custom-pickup-beacon\.lua$/)).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Edit object Lua for Pickup Beacon" }));
    const editor = await body.findByRole("dialog", { name: /objects\/custom-pickup-beacon\.lua/ });
    await expect(await within(editor).findByLabelText(/Lua source editor/)).toBeVisible();
    await userEvent.click(within(editor).getByRole("button", { name: /^Close$/ }));
    await waitFor(() => expect(editor).not.toBeInTheDocument());

    await userEvent.click(canvas.getByRole("button", { name: "Place in level: Pickup Beacon" }));
    await expect(canvas.getByRole("tab", { name: /^Items$/ })).toHaveAttribute("aria-selected", "true");
    await expect(canvas.getByRole("combobox", { name: "Scripted items" })).toHaveTextContent("Pickup Beacon");
    await expect(canvas.getByText("Click on the canvas to add the selected item")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Stop Adding Items" }));
    await expect(canvas.queryByText("Click on the canvas to add the selected item")).not.toBeInTheDocument();

    await userEvent.click(canvas.getByRole("tab", { name: /^Scripts$/ }));
    await userEvent.click(await canvas.findByRole("tab", { name: /^Code$/ }, { timeout: 30_000 }));
    await expect(canvas.getByRole("button", { name: /pickup-logic\.lua.*Object script template/ })).toBeVisible();
    await expect(canvas.getByRole("button", { name: /custom-pickup-beacon\.lua.*Object Lua/ })).toBeVisible();
    await userEvent.click(canvas.getByRole("tab", { name: "Preview and Export" }));
    await userEvent.upload(
      canvas.getByLabelText("Upload Script Package"),
      new File(["invalid ZIP"], "broken-package.zip", { type: "application/zip" }),
    );
    await userEvent.click(canvas.getByRole("tab", { name: /^Code$/ }));
    await expect(await canvas.findByText("broken-package.zip", { exact: false })).toBeVisible();
    await expect(canvas.getByRole("button", { name: /pickup-logic\.lua/ })).toBeVisible();

    await userEvent.click(canvas.getByRole("tab", { name: "Preview and Export" }));
    await userEvent.click(canvas.getByRole("button", { name: "Compile Bundle" }));
    await expect(canvas.getByText("Compile completed successfully", { exact: true })).toBeVisible();
  },
};

export const ReassignLevelHook: Story = {
  args: { game: Game.OTTO_MATIC, view: View.scripts },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const createHook = await canvas.findByRole("button", { name: "Create a level hook" }, { timeout: 30_000 });
    await userEvent.click(createHook);
    const form = within(body.getByRole("dialog", { name: "Create Script" }));
    await expect(form.getByRole("checkbox", { name: /^Level Start$/ })).toBeChecked();
    await userEvent.click(form.getByRole("button", { name: "Create Script" }));

    await userEvent.click(canvas.getByRole("tab", { name: "Assignments" }));
    const assignment = canvas.getByRole("combobox", { name: "Script for onLevelStart" });
    await expect(assignment).toHaveTextContent("Level Start Script");
    await userEvent.click(assignment);
    await userEvent.click(body.getByRole("option", { name: /^No script$/ }));
    await expect(assignment).toHaveTextContent("No script");

    await userEvent.click(canvas.getByRole("tab", { name: /^Code$/ }));
    await expect(canvas.getByRole("button", { name: /globals\/level-start-script\.lua/ })).toBeVisible();

    await userEvent.click(canvas.getByRole("tab", { name: "Assignments" }));
    const unassigned = canvas.getByRole("combobox", { name: "Script for onLevelStart" });
    await userEvent.click(unassigned);
    await userEvent.click(body.getByRole("option", { name: /^Level Start Script$/ }));
    await expect(unassigned).toHaveTextContent("Level Start Script");
  },
};
