import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import { Game } from "@/data/globals/globals";
import { View } from "@/editor/viewEnum";
import { GameEditorStory, type EditorMenuSelection } from "@/storybook/actualEditorMenuStory";
import { findEditorMenuConfig } from "@/storybook/editorMenuStoryConfig";
import { waitForEditorMenu } from "@/storybook/editorMenuStoryPlay";
import { editorViewHasCanvas } from "./EditorWorkspaceLayout";

const meta = {
  title: "Level Editor/Menu Fit",
  component: GameEditorStory,
  parameters: { layout: "fullscreen" },
  globals: { viewport: { value: "desktop", isRotated: false } },
  tags: ["test", "interaction"],
} satisfies Meta<typeof GameEditorStory>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A menu that only barely overflows its fixed-height panel hides a sliver of
 * controls behind a scrollbar for no real space saving; it should be tightened
 * to fit. Past this margin the scroll is unavoidable and spacing may relax.
 */
const NEAR_MISS_OVERFLOW_PX = 48;

function settledFrame(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 150));
}

/** Thumbnails and lazily parsed resources grow some menus after the first paint. */
async function measureSettledOverflow(panel: HTMLElement): Promise<number> {
  let previous = -1;
  for (let attempt = 0; attempt < 20; attempt++) {
    await settledFrame();
    const overflow = panel.scrollHeight - panel.clientHeight;
    if (overflow === previous) return overflow;
    previous = overflow;
  }
  return previous;
}

/** The inspector toggle is display:none on desktop, so it has no accessible name to query by; it is the expanded disclosure that controls the panel. */
async function findInspectorPanel(canvasElement: HTMLElement): Promise<HTMLElement> {
  const toggle = canvasElement.querySelector('button[aria-controls][aria-expanded="true"]');
  const panel = document.getElementById(toggle?.getAttribute("aria-controls") ?? "");
  await expect(panel).not.toBeNull();
  return panel ?? canvasElement;
}

function menuFitStory(game: Game, selection?: EditorMenuSelection, views?: readonly View[]): Story {
  return {
    args: { game, selection },
    play: async ({ canvasElement }) => {
      const canvas = await waitForEditorMenu(canvasElement);
      const tabs = (findEditorMenuConfig(game)?.tabs ?? []).filter(
        (tab) => editorViewHasCanvas(tab.view) && (views === undefined || views.includes(tab.view)),
      );
      await expect(tabs.length).toBeGreaterThan(0);

      for (const tab of tabs) {
        await userEvent.click(canvas.getByRole("tab", { name: tab.label }));
        const panel = await findInspectorPanel(canvasElement);
        const overflow = await measureSettledOverflow(panel);
        await expect({ tab: tab.label, overflow, nearMiss: overflow > 0 && overflow < NEAR_MISS_OVERFLOW_PX }).toEqual({ tab: tab.label, overflow, nearMiss: false });
      }
    },
  };
}

export const OttoMatic = menuFitStory(Game.OTTO_MATIC);
export const Bugdom = menuFitStory(Game.BUGDOM);
export const Bugdom2 = menuFitStory(Game.BUGDOM_2);
export const Nanosaur = menuFitStory(Game.NANOSAUR);
export const Nanosaur2 = menuFitStory(Game.NANOSAUR_2);
export const CroMagRally = menuFitStory(Game.CRO_MAG);
export const BillyFrontier = menuFitStory(Game.BILLY_FRONTIER);
export const MightyMike = menuFitStory(Game.MIGHTY_MIKE);
export const OttoMaticNothingSelected = menuFitStory(Game.OTTO_MATIC, { kind: "none" }, [View.items]);
export const OttoMaticFenceSelected = menuFitStory(Game.OTTO_MATIC, { kind: "fence", index: 0 }, [View.fences]);
export const OttoMaticFencePointSelected = menuFitStory(Game.OTTO_MATIC, { kind: "fence", index: 0, nub: 0 }, [View.fences]);
export const OttoMaticWaterSelected = menuFitStory(Game.OTTO_MATIC, { kind: "water", index: 0 }, [View.water]);
export const OttoMaticWaterPointSelected = menuFitStory(Game.OTTO_MATIC, { kind: "water", index: 0, nub: 0 }, [View.water]);
export const OttoMaticSplineSelected = menuFitStory(Game.OTTO_MATIC, { kind: "spline", index: 0 }, [View.splines]);
export const OttoMaticSplinePointSelected = menuFitStory(Game.OTTO_MATIC, { kind: "spline", index: 0, nub: 0 }, [View.splines]);
export const OttoMaticTileSelected = menuFitStory(Game.OTTO_MATIC, { kind: "tile", index: 0 }, [View.tiles, View.supertiles]);
export const BugdomFenceSelected = menuFitStory(Game.BUGDOM, { kind: "fence", index: 0 }, [View.fences]);
export const BugdomSplineSelected = menuFitStory(Game.BUGDOM, { kind: "spline", index: 0 }, [View.splines]);
export const Bugdom2WaterSelected = menuFitStory(Game.BUGDOM_2, { kind: "water", index: 0 }, [View.water]);
export const CroMagRallyFenceSelected = menuFitStory(Game.CRO_MAG, { kind: "fence", index: 0 }, [View.fences]);
