import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import { Game } from "@/data/globals/globals";
import { View } from "@/editor/viewEnum";
import { GameEditorStory } from "@/storybook/actualEditorMenuStory";
import { expectListboxOpen, waitForEditorMenu } from "@/storybook/editorMenuStoryPlay";

const meta = {
  title: "Level Editor/Menus/Items",
  component: GameEditorStory,
  parameters: { layout: "fullscreen" },
  tags: ["test", "visual"],
  args: { game: Game.OTTO_MATIC, view: View.items, selection: { kind: "item", index: 0 } },
} satisfies Meta<typeof GameEditorStory>;

export default meta;
type Story = StoryObj<typeof meta>;

async function expectItemInspector(canvasElement: HTMLElement): Promise<void> {
  const canvas = await waitForEditorMenu(canvasElement);
  await expect(canvas.getByRole("combobox", { name: "Placed item" })).toHaveValue("0");
  await expect(canvas.getByRole("group", { name: "Item position" })).toBeVisible();
  await expect(canvas.getByRole("spinbutton", { name: "Item X" })).toBeVisible();
  await expect(canvas.getByRole("spinbutton", { name: "Item Z" })).toBeVisible();
  await expect(canvas.getByRole("combobox", { name: "Item type" })).toBeVisible();
  await expect(canvas.getByRole("button", { name: "Delete Item" })).toBeEnabled();
}

function itemSelectedStory(game: Game): Story {
  return {
    args: { game },
    play: async ({ canvasElement }) => expectItemInspector(canvasElement),
  };
}

export const OttoMaticItemSelected = itemSelectedStory(Game.OTTO_MATIC);
export const BugdomItemSelected = itemSelectedStory(Game.BUGDOM);
export const Bugdom2ItemSelected = itemSelectedStory(Game.BUGDOM_2);
export const NanosaurItemSelected = itemSelectedStory(Game.NANOSAUR);
export const Nanosaur2ItemSelected = itemSelectedStory(Game.NANOSAUR_2);
export const CroMagRallyItemSelected = itemSelectedStory(Game.CRO_MAG);
export const BillyFrontierItemSelected = itemSelectedStory(Game.BILLY_FRONTIER);

export const NoItemSelected: Story = {
  args: { selection: { kind: "none" } },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await expect(canvas.getByText("No Item Selected")).toBeVisible();
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Placed item" }), "2");
    await expect(canvas.getByRole("button", { name: "Delete Item" })).toBeEnabled();
  },
};

export const ItemTypePickerOpen: Story = {
  args: { game: Game.CRO_MAG },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await userEvent.click(canvas.getByRole("combobox", { name: "Item type" }));
    await expectListboxOpen();
  },
};

export const PlacingNewItem: Story = {
  args: { game: Game.BUGDOM_2, selection: { kind: "placingItem", itemType: 0 } },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await expect(canvas.getByText("Click on the canvas to add the selected item")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Stop Adding Items" }));
    await expect(canvas.getByText("No Item Selected")).toBeVisible();
  },
};

export const PlacementPickerOpen: Story = {
  args: { game: Game.NANOSAUR, selection: { kind: "none" } },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await userEvent.click(canvas.getByRole("combobox", { name: "Item" }));
    await expectListboxOpen();
  },
};

export const LevelWithoutItemData: Story = {
  args: { game: Game.BILLY_FRONTIER, selection: { kind: "none" }, missingData: ["items"] },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Add Item List" }));
    await expect(canvas.getByText("No Items")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Add First Item" })).toBeEnabled();
  },
};

export const ItemSelectedNarrow: Story = {
  args: { game: Game.BUGDOM },
  globals: { viewport: { value: "narrow", isRotated: false } },
  tags: ["overflow"],
  play: async ({ canvasElement }) => expectItemInspector(canvasElement),
};

export const MightyMikeItemSelected: Story = {
  args: { game: Game.MIGHTY_MIKE },
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await expect(canvas.getByText("X")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Delete Item" })).toBeEnabled();
  },
};

export const MightyMikeNoItemSelected: Story = {
  args: { game: Game.MIGHTY_MIKE, selection: { kind: "none" } },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await expect(canvas.getByText("No Item Selected")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /Item Images (On|Off)/ }));
    await userEvent.click(canvas.getByRole("button", { name: "Add More Items" }));
    await expect(canvas.getByRole("button", { name: "Stop Adding Items" })).toBeVisible();
  },
};
