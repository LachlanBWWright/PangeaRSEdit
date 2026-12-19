import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Game } from "@/data/globals/globals";
import { View } from "@/editor/viewEnum";
import { GameEditorStory } from "@/storybook/actualEditorMenuStory";
import { expectListboxOpen, waitForEditorMenu, withinDocument } from "@/storybook/editorMenuStoryPlay";

const meta = {
  title: "Level Editor/Menus/Splines",
  component: GameEditorStory,
  parameters: { layout: "fullscreen" },
  tags: ["test", "visual"],
  args: { game: Game.OTTO_MATIC, view: View.splines, selection: { kind: "spline", index: 0 } },
} satisfies Meta<typeof GameEditorStory>;

export default meta;
type Story = StoryObj<typeof meta>;

type Canvas = Awaited<ReturnType<typeof waitForEditorMenu>>;

async function expectSplineInspector(canvasElement: HTMLElement): Promise<Canvas> {
  const canvas = await waitForEditorMenu(canvasElement);
  await expect(canvas.getByRole("combobox", { name: "Placed spline" })).toHaveValue("0");
  await expect(canvas.getByRole("button", { name: "Add Front Point" })).toBeEnabled();
  await expect(canvas.getByRole("button", { name: "Delete Spline" })).toBeEnabled();
  return canvas;
}

function getSplineItemPicker(canvas: Canvas): HTMLElement {
  return canvas.getByRole("combobox", { name: "Spline item" });
}

/** Mirrors a user picking an item from the spline item dropdown, the menu's own entry point. */
async function chooseSplineItemOption(canvas: Canvas, optionIndex: number): Promise<void> {
  await userEvent.click(getSplineItemPicker(canvas));
  await expectListboxOpen();
  const option = within(withinDocument().getByRole("listbox")).getAllByRole("option").at(optionIndex);
  if (option) await userEvent.click(option);
}

function splineSelectedStory(game: Game): Story {
  return {
    args: { game },
    play: async ({ canvasElement }) => {
      const canvas = await expectSplineInspector(canvasElement);
      await expect(getSplineItemPicker(canvas)).toBeVisible();
    },
  };
}

/** The default Cro-Mag Rally story track (Desert) has no splines; Jungle does. */
const CRO_MAG_SPLINE_LEVEL = "/assets/croMag/terrain/StoneAge_Jungle.ter";

export const OttoMaticSplineSelected = splineSelectedStory(Game.OTTO_MATIC);
export const BugdomSplineSelected = splineSelectedStory(Game.BUGDOM);
export const Bugdom2SplineSelected = splineSelectedStory(Game.BUGDOM_2);
export const Nanosaur2SplineSelected = splineSelectedStory(Game.NANOSAUR_2);
export const CroMagRallySplineSelected: Story = {
  ...splineSelectedStory(Game.CRO_MAG),
  args: { game: Game.CRO_MAG, levelUrl: CRO_MAG_SPLINE_LEVEL },
};
export const BillyFrontierSplineSelected = splineSelectedStory(Game.BILLY_FRONTIER);

export const NoSplineSelected: Story = {
  args: { selection: { kind: "none" } },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await expect(canvas.getByText("No Spline Selected")).toBeVisible();
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Placed spline" }), "1");
    await expect(canvas.getByRole("button", { name: "Delete Spline" })).toBeEnabled();
  },
};

export const SplinePointSelected: Story = {
  args: { game: Game.BUGDOM_2, selection: { kind: "spline", index: 0, nub: 2 } },
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await expect(canvas.getByRole("combobox", { name: "Spline point" })).toHaveValue("2");
    await expect(canvas.getByRole("group", { name: "Point 3 position" })).toBeVisible();
    await expect(canvas.getByRole("spinbutton", { name: "Spline point X" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Remove Point" })).toBeEnabled();
  },
};

export const SplineItemSelected: Story = {
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await expectSplineInspector(canvasElement);
    await chooseSplineItemOption(canvas, 1);
    await expect(canvas.getByText("Placement (0-1)")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Delete Spline Item" })).toBeEnabled();
  },
};

export const CroMagRallySplineItemSelected: Story = {
  args: { game: Game.CRO_MAG, levelUrl: CRO_MAG_SPLINE_LEVEL },
  tags: ["interaction"],
  play: SplineItemSelected.play,
};

export const SplineItemTypePickerOpen: Story = {
  args: { game: Game.BUGDOM },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await expectSplineInspector(canvasElement);
    await chooseSplineItemOption(canvas, 1);
    await userEvent.click(canvas.getByRole("combobox", { name: "Spline item type" }));
    await expectListboxOpen();
  },
};

export const AddingSplineItem: Story = {
  args: { game: Game.NANOSAUR_2 },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await expectSplineInspector(canvasElement);
    await chooseSplineItemOption(canvas, -1);
    await expect(canvas.getByRole("button", { name: "Delete Spline Item" })).toBeEnabled();
  },
};

export const PlacingNewSpline: Story = {
  args: {
    game: Game.BILLY_FRONTIER,
    selection: { kind: "creating", creation: { kind: "spline", points: [{ x: 300, z: 300 }, { x: 800, z: 500 }, { x: 1200, z: 400 }] } },
  },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await expect(canvas.getByText("Points: 3")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Finalize New Spline" }));
    await expect(canvas.getByRole("button", { name: "Delete Spline" })).toBeEnabled();
  },
};

export const LevelWithoutSplineData: Story = {
  args: { game: Game.BUGDOM_2, selection: { kind: "none" }, missingData: ["splines"] },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Add First Spline" }));
    await expect(canvas.getByText("No Splines")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Add First Spline" }));
    await expect(canvas.getByText("Click on the canvas to place spline points.")).toBeVisible();
  },
};

export const SplineItemSelectedNarrow: Story = {
  globals: { viewport: { value: "narrow", isRotated: false } },
  tags: ["overflow", "interaction"],
  play: SplineItemSelected.play,
};
