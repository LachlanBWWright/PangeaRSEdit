import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Game } from "@/data/globals/globals";
import { View } from "@/editor/viewEnum";
import { GameEditorStory } from "@/storybook/actualEditorMenuStory";
import { expectListboxOpen, waitForEditorMenu, withinDocument } from "@/storybook/editorMenuStoryPlay";

const meta = {
  title: "Level Editor/Menus/Mighty Mike Tiles",
  component: GameEditorStory,
  parameters: { layout: "fullscreen" },
  tags: ["test", "visual"],
  args: { game: Game.MIGHTY_MIKE, view: View.supertiles, selection: { kind: "none" } },
} satisfies Meta<typeof GameEditorStory>;

export default meta;
type Story = StoryObj<typeof meta>;

export const VisualTiles: Story = {
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await expect(canvas.getByText(/^Shared behavior for image #\d+$/)).toBeVisible();
  },
};

export const VisualTilesNarrow: Story = {
  globals: { viewport: { value: "narrow", isRotated: false } },
  tags: ["overflow"],
  play: VisualTiles.play,
};

export const BehaviorTiles: Story = {
  args: { view: View.tiles },
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await expect(canvas.getByText("Choose what painting on the map changes.")).toBeVisible();
  },
};

export const BehaviorTilesRenderingMaskBrush: Story = {
  args: { view: View.tiles },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    const [brushPicker] = canvas.getAllByRole("combobox");
    if (brushPicker) await userEvent.click(brushPicker);
    await expectListboxOpen();
    await userEvent.click(within(withinDocument().getByRole("listbox")).getByRole("option", { name: "Rendering Mask" }));
    await expect(canvas.getByText("Paint")).toBeVisible();
  },
};

export const Animations: Story = {
  args: { view: View.animations },
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await expect(await canvas.findByRole("button", { name: "Add animation" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Delete animation" })).toBeVisible();
    await expect(canvas.getByText("Transparent colors")).toBeVisible();
  },
};

export const AnimationsNarrow: Story = {
  args: { view: View.animations },
  globals: { viewport: { value: "narrow", isRotated: false } },
  tags: ["overflow"],
  play: Animations.play,
};
