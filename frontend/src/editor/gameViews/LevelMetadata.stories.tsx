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
