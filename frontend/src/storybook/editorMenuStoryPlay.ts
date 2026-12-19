import { expect, waitFor, within } from "storybook/test";

export const LEVEL_LOAD_TIMEOUT_MS = 30_000;

/** Waits for the story's bundled level to finish loading and returns queries scoped to the story canvas. */
export async function waitForEditorMenu(canvasElement: HTMLElement): Promise<ReturnType<typeof within>> {
  const canvas = within(canvasElement);
  await waitFor(
    () => expect(canvas.queryByText(/^Loading .+ level…$/)).toBeNull(),
    { timeout: LEVEL_LOAD_TIMEOUT_MS },
  );
  return canvas;
}

/** Radix select and dialog content renders in a portal outside the story canvas. */
export function withinDocument(): ReturnType<typeof within> {
  return within(document.body);
}

/** Waits for a portalled Radix listbox to finish its open animation with selectable options. */
export async function expectListboxOpen(): Promise<void> {
  const listbox = await withinDocument().findByRole("listbox");
  await waitFor(() => expect(listbox).toBeVisible());
  await expect(within(listbox).getAllByRole("option").length).toBeGreaterThan(1);
}
