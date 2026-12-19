import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Game } from "@/data/globals/globals";
import { View } from "@/editor/viewEnum";
import { GameEditorStory } from "@/storybook/actualEditorMenuStory";
import { waitForEditorMenu } from "@/storybook/editorMenuStoryPlay";

const meta = {
  title: "Level Editor/Menus/Visual Tiles",
  component: GameEditorStory,
  parameters: { layout: "fullscreen" },
  tags: ["test", "visual"],
  args: { game: Game.BUGDOM, view: View.supertiles, selection: { kind: "tile", index: 0 } },
} satisfies Meta<typeof GameEditorStory>;

export default meta;
type Story = StoryObj<typeof meta>;

async function expectTileImagePalette(canvasElement: HTMLElement): Promise<void> {
  const canvas = await waitForEditorMenu(canvasElement);
  await expect(canvas.getByText(/^Tile Images · \d+ tiles · Selected #\d+$/)).toBeVisible();
}

function visualTilesStory(game: Game, tile: number): Story {
  return {
    args: { game, selection: { kind: "tile", index: tile } },
    play: async ({ canvasElement }) => expectTileImagePalette(canvasElement),
  };
}

export const BugdomVisualTiles = visualTilesStory(Game.BUGDOM, 0);
export const BugdomSupertileSelected = visualTilesStory(Game.BUGDOM, 24);
export const NanosaurVisualTiles = visualTilesStory(Game.NANOSAUR, 0);
export const NanosaurSupertileSelected = visualTilesStory(Game.NANOSAUR, 40);

export const BugdomVisualTilesNarrow: Story = {
  globals: { viewport: { value: "narrow", isRotated: false } },
  tags: ["overflow"],
  play: async ({ canvasElement }) => expectTileImagePalette(canvasElement),
};

export const BugdomLevelScale: Story = {
  args: { view: View.vertexColors },
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await expect(canvas.getByText("Level scale")).toBeVisible();
    await expect(canvas.getByRole("spinbutton", { name: "Tile world size" })).toBeVisible();
    await expect(canvas.queryByText("Placement behavior")).toBeNull();
    await expect(canvas.getByRole("button", { name: "Apply Level Scale" })).toBeVisible();
  },
};

export const NanosaurCollisionAndPaths: Story = {
  args: { game: Game.NANOSAUR, view: View.collisionPath },
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await expect(canvas.getByText("Collision and path layer")).toBeVisible();
    await expect(canvas.getByText("Paint layer")).toBeVisible();
  },
};
