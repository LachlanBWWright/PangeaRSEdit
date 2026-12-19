import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Game } from "@/data/globals/globals";
import { View } from "@/editor/viewEnum";
import { GameEditorStory } from "@/storybook/actualEditorMenuStory";
import { waitForEditorMenu } from "@/storybook/editorMenuStoryPlay";

const meta = {
  title: "Level Editor/Menus/Supertiles",
  component: GameEditorStory,
  parameters: { layout: "fullscreen" },
  tags: ["test", "visual"],
  args: { game: Game.OTTO_MATIC, view: View.supertiles, selection: { kind: "tile", index: 0 } },
} satisfies Meta<typeof GameEditorStory>;

export default meta;
type Story = StoryObj<typeof meta>;

async function expectSupertileInspector(canvasElement: HTMLElement, tile: number): Promise<void> {
  const canvas = await waitForEditorMenu(canvasElement);
  await expect(canvas.getByText(/^Supertiles Wide: \d+$/)).toBeVisible();
  await expect(canvas.getByText(`Current Tile: #${tile}`)).toBeVisible();
  await expect(canvas.getByText("Download Selected Tile")).toBeVisible();
  await expect(canvas.getByText("Upload Image For Whole Map")).toBeVisible();
}

function supertileStory(game: Game, tile = 0): Story {
  return {
    args: { game, selection: { kind: "tile", index: tile } },
    play: async ({ canvasElement }) => expectSupertileInspector(canvasElement, tile),
  };
}

export const OttoMaticSupertiles = supertileStory(Game.OTTO_MATIC);
export const Bugdom2Supertiles = supertileStory(Game.BUGDOM_2);
export const Nanosaur2Supertiles = supertileStory(Game.NANOSAUR_2);
export const BillyFrontierSupertiles = supertileStory(Game.BILLY_FRONTIER);

export const OttoMaticSupertileSelected = supertileStory(Game.OTTO_MATIC, 37);
export const Bugdom2SupertileSelected = supertileStory(Game.BUGDOM_2, 12);

export const OttoMaticLevelScale: Story = {
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await expect(canvas.getByText("Level scale")).toBeVisible();
    await expect(canvas.getByRole("spinbutton", { name: "Tile world size" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Apply Level Scale" })).toBeVisible();
  },
};

export const CroMagRallyCheckpointsAndPaths: Story = {
  args: { game: Game.CRO_MAG, selection: { kind: "tile", index: 4 } },
  play: async ({ canvasElement }) => {
    await expectSupertileInspector(canvasElement, 4);
    const canvas = await waitForEditorMenu(canvasElement);
    await expect(canvas.getByText("Checkpoints")).toBeVisible();
    await expect(canvas.getByText("Racing Paths")).toBeVisible();
  },
};

export const SupertilesNarrow: Story = {
  args: { game: Game.CRO_MAG, selection: { kind: "tile", index: 4 } },
  globals: { viewport: { value: "narrow", isRotated: false } },
  tags: ["overflow"],
  play: async ({ canvasElement }) => expectSupertileInspector(canvasElement, 4),
};
