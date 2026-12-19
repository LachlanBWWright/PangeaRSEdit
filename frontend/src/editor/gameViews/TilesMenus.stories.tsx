import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import { Game } from "@/data/globals/globals";
import { View } from "@/editor/viewEnum";
import { GameEditorStory } from "@/storybook/actualEditorMenuStory";
import { waitForEditorMenu } from "@/storybook/editorMenuStoryPlay";

const meta = {
  title: "Level Editor/Menus/Tiles",
  component: GameEditorStory,
  parameters: { layout: "fullscreen" },
  tags: ["test", "visual"],
  args: { game: Game.BUGDOM_2, view: View.tiles, selection: { kind: "none" } },
} satisfies Meta<typeof GameEditorStory>;

export default meta;
type Story = StoryObj<typeof meta>;

type Canvas = Awaited<ReturnType<typeof waitForEditorMenu>>;

async function expectTopologyBrush(canvasElement: HTMLElement): Promise<Canvas> {
  const canvas = await waitForEditorMenu(canvasElement);
  await expect(canvas.getByRole("tab", { name: "Topology", selected: true })).toBeVisible();
  await expect(canvas.getByText("Brush Mode")).toBeVisible();
  await expect(canvas.getByText("Adjustment Mode")).toBeVisible();
  return canvas;
}

async function openSubTab(canvas: Canvas, name: string): Promise<void> {
  await userEvent.click(canvas.getByRole("tab", { name }));
  await expect(canvas.getByRole("tab", { name, selected: true })).toBeVisible();
}

function topologyStory(game: Game): Story {
  return {
    args: { game },
    play: async ({ canvasElement }) => {
      await expectTopologyBrush(canvasElement);
    },
  };
}

export const Bugdom2Topology = topologyStory(Game.BUGDOM_2);
export const Nanosaur2Topology = topologyStory(Game.NANOSAUR_2);
export const CroMagRallyTopology = topologyStory(Game.CRO_MAG);
export const BillyFrontierTopology = topologyStory(Game.BILLY_FRONTIER);

export const Bugdom2EmptyTiles: Story = {
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await expectTopologyBrush(canvasElement);
    await openSubTab(canvas, "Empty Tiles");
    await expect(canvas.getByText(/^Click on the map to mark tiles as empty/)).toBeVisible();
  },
};

export const CroMagRallyTileAttributes: Story = {
  args: { game: Game.CRO_MAG },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await expectTopologyBrush(canvasElement);
    await openSubTab(canvas, "Attributes");
    await expect(canvas.getByText("Surface property")).toBeVisible();
  },
};

export const OttoMaticTopology: Story = {
  args: { game: Game.OTTO_MATIC },
  play: async ({ canvasElement }) => {
    const canvas = await expectTopologyBrush(canvasElement);
    await expect(canvas.getByRole("tab", { name: "Electric Floor 1" })).toBeVisible();
  },
};

export const OttoMaticElectricFloor: Story = {
  args: { game: Game.OTTO_MATIC },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await expectTopologyBrush(canvasElement);
    await openSubTab(canvas, "Electric Floor 2");
    await expect(canvas.getByText(/^Click on the map to mark tiles as Electric Floor 2/)).toBeVisible();
  },
};

export const NanosaurTerrain: Story = {
  args: { game: Game.NANOSAUR },
  play: async ({ canvasElement }) => {
    const canvas = await expectTopologyBrush(canvasElement);
    await expect(canvas.getByText("Height Value")).toBeVisible();
    await expect(canvas.queryByText("Edit Target")).toBeNull();
  },
};

export const NanosaurTerrainAttributes: Story = {
  args: { game: Game.NANOSAUR },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await expectTopologyBrush(canvasElement);
    await openSubTab(canvas, "Attributes");
    await expect(canvas.getByText("Surface property")).toBeVisible();
  },
};

export const BugdomTerrainTopology: Story = {
  args: { game: Game.BUGDOM },
  play: async ({ canvasElement }) => {
    const canvas = await expectTopologyBrush(canvasElement);
    await expect(canvas.getByRole("tab", { name: "Vertex coloring" })).toBeVisible();
  },
};

export const BugdomVertexColoring: Story = {
  args: { game: Game.BUGDOM },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await expectTopologyBrush(canvasElement);
    await openSubTab(canvas, "Vertex coloring");
    await expect(canvas.getByText("Terrain vertex colors")).toBeVisible();
    await expect(canvas.getByText("Paint colors")).toBeVisible();
  },
};

export const OttoMaticTopologyNarrow: Story = {
  args: { game: Game.OTTO_MATIC },
  globals: { viewport: { value: "narrow", isRotated: false } },
  tags: ["overflow"],
  play: async ({ canvasElement }) => {
    await expectTopologyBrush(canvasElement);
  },
};
