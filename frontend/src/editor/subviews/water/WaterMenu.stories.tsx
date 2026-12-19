import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import { Game } from "@/data/globals/globals";
import { View } from "@/editor/viewEnum";
import { GameEditorStory } from "@/storybook/actualEditorMenuStory";
import { expectListboxOpen, waitForEditorMenu } from "@/storybook/editorMenuStoryPlay";

const meta = {
  title: "Level Editor/Menus/Water",
  component: GameEditorStory,
  parameters: { layout: "fullscreen" },
  tags: ["test", "visual"],
  args: { game: Game.OTTO_MATIC, view: View.water, selection: { kind: "water", index: 0 } },
} satisfies Meta<typeof GameEditorStory>;

export default meta;
type Story = StoryObj<typeof meta>;

async function expectWaterInspector(canvasElement: HTMLElement): Promise<void> {
  const canvas = await waitForEditorMenu(canvasElement);
  await expect(canvas.getByRole("heading", { name: /^.+ \(\d+ points\)$/ })).toBeVisible();
  await expect(canvas.getByRole("combobox", { name: "Water type" })).toBeVisible();
  await expect(canvas.getByRole("spinbutton", { name: "Hotspot X" })).toBeVisible();
  await expect(canvas.getByRole("spinbutton", { name: "Hotspot Z" })).toBeVisible();
  await expect(canvas.getByRole("button", { name: "Delete Water Body" })).toBeEnabled();
}

function waterSelectedStory(game: Game): Story {
  return {
    args: { game },
    play: async ({ canvasElement }) => expectWaterInspector(canvasElement),
  };
}

/** The default Billy Frontier story level (a town map) has no liquid; swamp maps do. */
const BILLY_SWAMP_LEVEL = "/assets/billyFrontier/terrain/swamp_shootout.ter";

export const OttoMaticWaterSelected = waterSelectedStory(Game.OTTO_MATIC);
export const Bugdom2WaterSelected = waterSelectedStory(Game.BUGDOM_2);
export const Nanosaur2WaterSelected = waterSelectedStory(Game.NANOSAUR_2);
export const BillyFrontierWaterSelected: Story = {
  args: { game: Game.BILLY_FRONTIER, levelUrl: BILLY_SWAMP_LEVEL },
  play: async ({ canvasElement }) => expectWaterInspector(canvasElement),
};

/** No bundled Cro-Mag Rally track ships liquid, so its water tab opens on the empty-level prompt. */
export const CroMagRallyWithoutWaterBodies: Story = {
  args: { game: Game.CRO_MAG, selection: { kind: "none" } },
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await expect(canvas.getByText("No Water Bodies")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Add First Water Body" })).toBeEnabled();
  },
};

export const NoWaterBodySelected: Story = {
  args: { selection: { kind: "none" } },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await expect(canvas.getByText("No Water Body Selected")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Add New Water Body" }));
    await expect(canvas.getByText("Points: 0")).toBeVisible();
  },
};

export const WaterPointSelected: Story = {
  args: { game: Game.BUGDOM_2, selection: { kind: "water", index: 0, nub: 1 } },
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await expect(canvas.getByRole("combobox", { name: "Water point" })).toHaveValue("1");
    await expect(canvas.getByRole("group", { name: "Point 2 position" })).toBeVisible();
    await expect(canvas.getByRole("spinbutton", { name: "Water point X" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Remove Last Point" })).toBeEnabled();
  },
};

export const WaterTypePickerOpen: Story = {
  args: { game: Game.NANOSAUR_2 },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await userEvent.click(canvas.getByRole("combobox", { name: "Water type" }));
    await expectListboxOpen();
  },
};

export const FixedHeightWater: Story = {
  args: { game: Game.BILLY_FRONTIER, levelUrl: BILLY_SWAMP_LEVEL },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    const fixedHeight = canvas.getByRole("switch", { name: "Use fixed world height" });
    if (fixedHeight.getAttribute("aria-checked") !== "true") await userEvent.click(fixedHeight);
    await expect(canvas.getByText(/^Fixed height: \d+ world units$/)).toBeVisible();
  },
};

export const PlacingNewWaterBody: Story = {
  args: {
    game: Game.CRO_MAG,
    selection: { kind: "creating", creation: { kind: "water", points: [{ x: 400, z: 400 }, { x: 900, z: 420 }, { x: 900, z: 900 }, { x: 420, z: 880 }] } },
  },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await expect(canvas.getByText("Points: 4")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Finalize New Water Body" })).toBeEnabled();
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }));
    await expect(canvas.getByText("No Water Bodies")).toBeVisible();
  },
};

export const LevelWithoutWaterData: Story = {
  args: { game: Game.BUGDOM_2, selection: { kind: "none" }, missingData: ["water"] },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Add First Water Body" }));
    await expect(canvas.getByText("No Water Bodies")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Add First Water Body" }));
    await expect(canvas.getByRole("button", { name: "Finalize New Water Body" })).toBeDisabled();
  },
};

export const WaterSelectedNarrow: Story = {
  args: { game: Game.BUGDOM_2 },
  globals: { viewport: { value: "narrow", isRotated: false } },
  tags: ["overflow"],
  play: async ({ canvasElement }) => expectWaterInspector(canvasElement),
};
