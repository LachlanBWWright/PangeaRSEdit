import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import { Game } from "@/data/globals/globals";
import { View } from "@/editor/viewEnum";
import { GameEditorStory, enableStoryScripting } from "@/storybook/actualEditorMenuStory";
import { waitForEditorMenu } from "@/storybook/editorMenuStoryPlay";

enableStoryScripting();

const meta = {
  title: "Level Editor/Menus/Scripts",
  component: GameEditorStory,
  parameters: { layout: "fullscreen" },
  tags: ["test", "visual"],
  args: { game: Game.OTTO_MATIC, view: View.scripts, selection: { kind: "none" } },
} satisfies Meta<typeof GameEditorStory>;

export default meta;
type Story = StoryObj<typeof meta>;

type Canvas = Awaited<ReturnType<typeof waitForEditorMenu>>;

/** The selected section is remembered per game, so stories reset it rather than assuming a default. */
async function openSection(canvas: Canvas, name: string): Promise<void> {
  await userEvent.click(canvas.getByRole("button", { name }));
  await expect(canvas.getByRole("button", { name, pressed: true })).toBeVisible();
}

function levelEventsStory(game: Game): Story {
  return {
    args: { game },
    play: async ({ canvasElement }) => {
      const canvas = await waitForEditorMenu(canvasElement);
      await openSection(canvas, "Level events");
      await expect(canvas.getByRole("button", { name: "Test level" })).toBeVisible();
      await expect(canvas.getByRole("button", { name: "Build bundle" })).toBeVisible();
    },
  };
}

export const OttoMaticLevelEvents = levelEventsStory(Game.OTTO_MATIC);
export const BugdomLevelEvents = levelEventsStory(Game.BUGDOM);
export const Bugdom2LevelEvents = levelEventsStory(Game.BUGDOM_2);
export const NanosaurLevelEvents = levelEventsStory(Game.NANOSAUR);
export const Nanosaur2LevelEvents = levelEventsStory(Game.NANOSAUR_2);
export const CroMagRallyLevelEvents = levelEventsStory(Game.CRO_MAG);
export const BillyFrontierLevelEvents = levelEventsStory(Game.BILLY_FRONTIER);
export const MightyMikeLevelEvents = levelEventsStory(Game.MIGHTY_MIKE);

export const ObjectsSection: Story = {
  args: { game: Game.BUGDOM_2 },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await openSection(canvas, "Objects");
    await expect(canvas.getByRole("button", { name: "New object" })).toBeVisible();
  },
};

export const LuaSourceSection: Story = {
  args: { game: Game.CRO_MAG },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await openSection(canvas, "Lua source");
  },
};

export const TestAndExportSection: Story = {
  args: { game: Game.NANOSAUR_2 },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await openSection(canvas, "Test & export");
  },
};

export const ApiReferenceSection: Story = {
  args: { game: Game.BILLY_FRONTIER },
  tags: ["interaction"],
  play: async ({ canvasElement }) => {
    const canvas = await waitForEditorMenu(canvasElement);
    await openSection(canvas, "API reference");
  },
};

export const LevelEventsNarrow: Story = {
  args: { game: Game.BUGDOM },
  globals: { viewport: { value: "narrow", isRotated: false } },
  tags: ["overflow"],
  play: levelEventsStory(Game.BUGDOM).play,
};
