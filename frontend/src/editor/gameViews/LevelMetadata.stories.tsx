import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { getFeatureFlags, setFeatureFlags } from "@/config/featureFlags";
import { Game } from "@/data/globals/globals";
import { GameEditorStory } from "@/storybook/actualEditorMenuStory";
import { OttoLevelType } from "@/editor/utils/levelType";
import { View } from "@/editor/viewEnum";

const meta = {
  title: "Level Editor/Level Metadata",
  component: GameEditorStory,
  tags: ["test", "interaction"],
  parameters: { layout: "fullscreen" },
  beforeEach: () => {
    const flags = getFeatureFlags();
    expect(setFeatureFlags({ ...flags, levelMetadata: true }).isOk()).toBe(true);
    return () => {
      setFeatureFlags(flags);
    };
  },
} satisfies Meta<typeof GameEditorStory>;

export default meta;
type Story = StoryObj<typeof meta>;

function metadataStory(game: Game): Story {
  return {
    args: { game, view: View.metadata },
    tags: ["visual"],
    play: async ({ canvasElement }) => {
      const canvas = within(canvasElement);
      await expect(
        await canvas.findByText(/additional level-dependent branches are catalogued/, {}, { timeout: 30_000 }),
      ).toBeVisible();
    },
  };
}

export const BugdomMetadata = metadataStory(Game.BUGDOM);
export const Bugdom2Metadata = metadataStory(Game.BUGDOM_2);
export const NanosaurMetadata = metadataStory(Game.NANOSAUR);
export const Nanosaur2Metadata = metadataStory(Game.NANOSAUR_2);
export const CroMagRallyMetadata = metadataStory(Game.CRO_MAG);
export const BillyFrontierMetadata = metadataStory(Game.BILLY_FRONTIER);
export const MightyMikeMetadata = metadataStory(Game.MIGHTY_MIKE);

export const EarthFarmNarrow: Story = {
  args: { game: Game.OTTO_MATIC, levelNumber: OttoLevelType.EarthFarm, view: View.metadata },
  globals: { viewport: { value: "narrow", isRotated: false } },
  tags: ["overflow"],
};

export const EarthFarmOverride: Story = {
  args: { game: Game.OTTO_MATIC, levelNumber: OttoLevelType.EarthFarm },
  play: async ({ canvasElement, userEvent }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      await canvas.findByRole("tab", { name: /^Metadata$/ }, { timeout: 30_000 }),
    );
    await expect(canvas.getByText("Earth Farm", { exact: true })).toBeVisible();

    const setting = canvas.getByRole("checkbox", { name: /^Fence post sinking$/ });
    const override = canvas.getByRole("checkbox", { name: "Override Fence post sinking" });
    const reset = canvas.getByRole("button", { name: "Reset Fence post sinking" });
    await expect(setting).toBeDisabled();
    await expect(setting).toBeChecked();
    await expect(reset).toBeDisabled();

    await userEvent.click(override);
    await expect(setting).toBeEnabled();
    await userEvent.click(setting);
    await expect(setting).not.toBeChecked();
    await expect(canvas.getByText(/resource present/)).toBeVisible();

    await userEvent.click(reset);
    await expect(override).not.toBeChecked();
    await expect(setting).toBeDisabled();
    await expect(setting).toBeChecked();
    await expect(canvas.getByText(/Edit a property to create/)).toBeVisible();
  },
};
