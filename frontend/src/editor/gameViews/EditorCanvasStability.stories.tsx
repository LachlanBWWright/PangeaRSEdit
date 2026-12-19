import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { Game } from "@/data/globals/globals";
import { GameEditorStory } from "@/storybook/actualEditorMenuStory";
import { findEditorMenuConfig } from "@/storybook/editorMenuStoryConfig";
import { waitForEditorMenu } from "@/storybook/editorMenuStoryPlay";
import { editorViewHasCanvas } from "./EditorWorkspaceLayout";

const meta = {
  title: "Level Editor/Canvas Stability",
  component: GameEditorStory,
  parameters: { layout: "fullscreen" },
  tags: ["test", "interaction"],
} satisfies Meta<typeof GameEditorStory>;

export default meta;
type Story = StoryObj<typeof meta>;

interface FrameBox {
  readonly top: number;
  readonly height: number;
}

function measure(element: HTMLElement): FrameBox {
  const rect = element.getBoundingClientRect();
  return { top: Math.round(rect.top), height: Math.round(rect.height) };
}

/** Switching between canvas tabs must never move or resize the Konva/Three canvas frame. */
function canvasStabilityStory(game: Game): Story {
  return {
    args: { game },
    play: async ({ canvasElement }) => {
      const canvas = await waitForEditorMenu(canvasElement);
      const tabs = findEditorMenuConfig(game)?.tabs.filter((tab) => editorViewHasCanvas(tab.view)) ?? [];
      await expect(tabs.length).toBeGreaterThan(1);

      let baseline: FrameBox | undefined;
      for (const tab of tabs) {
        await userEvent.click(canvas.getByRole("tab", { name: tab.label }));
        const frame = await canvas.findByRole("region", { name: "Level canvas" });
        await waitFor(() => expect(frame.getBoundingClientRect().height).toBeGreaterThan(0));
        const box = measure(frame);
        baseline ??= box;
        await expect({ tab: tab.label, ...box }).toEqual({ tab: tab.label, ...baseline });
      }
    },
  };
}

export const OttoMatic = canvasStabilityStory(Game.OTTO_MATIC);
export const Bugdom = canvasStabilityStory(Game.BUGDOM);
export const Bugdom2 = canvasStabilityStory(Game.BUGDOM_2);
export const Nanosaur = canvasStabilityStory(Game.NANOSAUR);
export const Nanosaur2 = canvasStabilityStory(Game.NANOSAUR_2);
export const CroMagRally = canvasStabilityStory(Game.CRO_MAG);
export const BillyFrontier = canvasStabilityStory(Game.BILLY_FRONTIER);
export const MightyMike = canvasStabilityStory(Game.MIGHTY_MIKE);
export const NarrowViewport: Story = {
  ...canvasStabilityStory(Game.OTTO_MATIC),
  globals: { viewport: { value: "narrow", isRotated: false } },
};
