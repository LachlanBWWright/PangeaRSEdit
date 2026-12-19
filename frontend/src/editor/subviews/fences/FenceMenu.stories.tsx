import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import { Game } from "@/data/globals/globals";
import { View } from "@/editor/viewEnum";
import { GameEditorStory } from "@/storybook/actualEditorMenuStory";
import { expectListboxOpen, waitForEditorMenu } from "@/storybook/editorMenuStoryPlay";

const meta = {
  title: "Level Editor/Menus/Fences",
  component: GameEditorStory,
  parameters: { layout: "fullscreen" },
  tags: ["test", "visual"],
  args: { game: Game.OTTO_MATIC, view: View.fences, selection: { kind: "fence", index: 0 } },
} satisfies Meta<typeof GameEditorStory>;

export default meta;
type Story = StoryObj<typeof meta>;

async function expectFenceInspector(canvasElement: HTMLElement): Promise<void> {
  const canvas = await waitForEditorMenu(canvasElement);
  await expect(canvas.getByRole("heading", { name: /^.+ \(\d+ points\)$/ })).toBeVisible();
  await expect(canvas.getByRole("combobox", { name: "Placed fence" })).toHaveValue("0");
  await expect(canvas.getByRole("combobox", { name: "Fence type" })).toBeVisible();
  await expect(canvas.getByRole("button", { name: "Delete Fence" })).toBeEnabled();
}

function fenceSelectedStory(game: Game): Story {
  return {
    args: { game },
    play: async ({ canvasElement }) => expectFenceInspector(canvasElement),
  };
}

export const OttoMaticFenceSelected = fenceSelectedStory(Game.OTTO_MATIC);
export const BugdomFenceSelected = fenceSelectedStory(Game.BUGDOM);
export const Bugdom2FenceSelected = fenceSelectedStory(Game.BUGDOM_2);
export const Nanosaur2FenceSelected = fenceSelectedStory(Game.NANOSAUR_2);
export const CroMagRallyFenceSelected = fenceSelectedStory(Game.CRO_MAG);
export const BillyFrontierFenceSelected = fenceSelectedStory(Game.BILLY_FRONTIER);

export const NoFenceSelected: Story = {
  args: { selection: { kind: "none" } },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await expect(canvas.getByText("No Fence Selected")).toBeVisible();
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Placed fence" }), "1");
    await expect(canvas.getByRole("combobox", { name: "Placed fence" })).toHaveValue("1");
    await expect(canvas.getByRole("heading", { name: /^.+ \(\d+ points\)$/ })).toBeVisible();
  },
};

export const FencePointSelected: Story = {
  args: { game: Game.BUGDOM_2, selection: { kind: "fence", index: 0, nub: 1 } },
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await expect(canvas.getByRole("combobox", { name: "Fence point" })).toHaveValue("1");
    await expect(canvas.getByRole("group", { name: "Point 2 position" })).toBeVisible();
    await expect(canvas.getByRole("spinbutton", { name: "Fence point X" })).toBeVisible();
    await expect(canvas.getByRole("spinbutton", { name: "Fence point Z" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Remove Point" })).toBeEnabled();
  },
};

export const FenceTypePickerOpen: Story = {
  args: { game: Game.BUGDOM_2 },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await userEvent.click(canvas.getByRole("combobox", { name: "Fence type" }));
    await expectListboxOpen();
  },
};

export const PlacingNewFence: Story = {
  args: {
    game: Game.CRO_MAG,
    selection: { kind: "creating", creation: { kind: "fence", points: [{ x: 400, z: 400 }, { x: 900, z: 420 }, { x: 1300, z: 800 }] } },
  },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await expect(canvas.getByText("Points: 3")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Finalize New Fence" })).toBeEnabled();
    await userEvent.click(canvas.getByRole("button", { name: "Undo Last Point" }));
    await expect(canvas.getByText("Points: 2")).toBeVisible();
  },
};

export const PlacingNewFenceWithoutPoints: Story = {
  args: { game: Game.CRO_MAG, selection: { kind: "creating", creation: { kind: "fence", points: [] } } },
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await expect(canvas.getByText("Points: 0")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Finalize New Fence" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Undo Last Point" })).toBeDisabled();
  },
};

export const LevelWithoutFenceData: Story = {
  args: { game: Game.BILLY_FRONTIER, selection: { kind: "none" }, missingData: ["fences"] },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Add First Fence" }));
    await expect(canvas.getByText("No Fences")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Add First Fence" }));
    await expect(canvas.getByText("Click on the canvas to place fence points.")).toBeVisible();
  },
};

export const FenceSelectedNarrow: Story = {
  args: { game: Game.NANOSAUR_2 },
  globals: { viewport: { value: "narrow", isRotated: false } },
  tags: ["overflow"],
  play: async ({ canvasElement }) => expectFenceInspector(canvasElement),
};
