import { expect, test, type Locator } from "@playwright/test";

const MENU_SELECTOR = "[data-editor-menu-surface] > div";
const EDITOR_MENUS = [
  {
    game: "Otto Matic",
    story: "otto-matic",
    tabs: ["Fences", "Water", "Items", "Splines", "Scripts", "Tiles", "Supertiles"],
  },
  {
    game: "Bugdom",
    story: "bugdom",
    tabs: [
      "Fences",
      "Items",
      "Splines",
      "Scripts",
      "Terrain",
      "Visual Tiles",
      "Level Scale",
    ],
  },
  {
    game: "Bugdom 2",
    story: "bugdom-2",
    tabs: ["Fences", "Water", "Items", "Splines", "Scripts", "Tiles", "Supertiles"],
  },
  {
    game: "Nanosaur",
    story: "nanosaur",
    tabs: ["Items", "Scripts", "Terrain", "Visual Tiles", "Collision & Paths"],
  },
  {
    game: "Nanosaur 2",
    story: "nanosaur-2",
    tabs: ["Fences", "Water", "Items", "Splines", "Scripts", "Tiles", "Supertiles"],
  },
  {
    game: "Cro-Mag Rally",
    story: "cro-mag-rally",
    tabs: ["Fences", "Water", "Items", "Splines", "Scripts", "Tiles", "Supertiles"],
  },
  {
    game: "Billy Frontier",
    story: "billy-frontier",
    tabs: ["Fences", "Water", "Items", "Splines", "Scripts", "Tiles", "Supertiles"],
  },
  {
    game: "Mighty Mike",
    story: "mighty-mike",
    tabs: ["Items", "Scripts", "Visual Tiles", "Behavior Tiles", "Animations"],
  },
] as const;
const EDITOR_WIDTHS = [320, 640, 1024] as const;

async function expectNoHorizontalOverflow(
  locator: Locator,
  context: string,
): Promise<void> {
  const violations = await locator.locator("*").evaluateAll((elements) =>
    elements.flatMap((element) => {
      const overflowX = window.getComputedStyle(element).overflowX;
      if (
        overflowX !== "visible" ||
        element.scrollWidth <= element.clientWidth + 1
      ) {
        return [];
      }
      return [{
        className: element.getAttribute("class") ?? "",
        clientWidth: element.clientWidth,
        label:
          element.getAttribute("data-editor-menu-column") ??
          element.getAttribute("role") ??
          "menu",
        scrollWidth: element.scrollWidth,
        tagName: element.tagName.toLowerCase(),
      }];
    }),
  );

  expect(violations, context).toEqual([]);
}

for (const menu of EDITOR_MENUS) {
  for (const width of EDITOR_WIDTHS) {
    test(`${menu.game} tabs and panels fit at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(
        `/iframe.html?id=level-editor-menu-layouts--${menu.story}&viewMode=story`,
      );
      const gameMenu = page.locator(`[data-editor-game="${menu.game}"]`);
      await expect(gameMenu).toHaveCount(1);
      const toolbar = gameMenu.locator("[data-editor-menu-toolbar]");
      await expect(toolbar.getByRole("tab")).toHaveCount(menu.tabs.length);
      for (const tab of menu.tabs) {
        const trigger = toolbar.getByRole("tab", { name: tab, exact: true });
        if (await trigger.isDisabled()) continue;
        await trigger.click();
        await expect(trigger).toHaveAttribute("aria-selected", "true");
        await expect(gameMenu).toHaveAttribute("data-editor-tab", tab);
        const context = `${menu.game} / ${tab} / ${String(width)}px`;
        await expectNoHorizontalOverflow(gameMenu, context);
        expect(await page.evaluate(() =>
          document.documentElement.scrollWidth - document.documentElement.clientWidth,
        ), context).toBeLessThanOrEqual(1);
      }
    });
  }
}

test("phone inspector collapses, reopens, and adapts across the tablet breakpoint", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/iframe.html?id=level-editor-menu-layouts--otto-matic&viewMode=story");
  const hide = page.getByRole("button", { name: "Hide inspector" });
  const show = page.getByRole("button", { name: "Show inspector" });
  const scroller = page.locator(`${MENU_SELECTOR} > div[id]`);
  await expect(scroller).toHaveCSS("overflow-y", "auto");
  expect((await scroller.boundingBox())?.height).toBeCloseTo(568 * 0.38, 0);
  await hide.click();
  await expect(show).toHaveAttribute("aria-expanded", "false");
  await expect(scroller).toBeHidden();
  await show.click();
  await expect(hide).toHaveAttribute("aria-expanded", "true");
  await expect(scroller).toBeVisible();

  await page.getByRole("tab", { name: "Items", exact: true }).click();
  const verticalRange = await scroller.evaluate((element) => {
    const available = element.scrollHeight - element.clientHeight;
    element.scrollTop = available;
    return { available, reached: element.scrollTop };
  });
  expect(verticalRange.available).toBeGreaterThan(0);
  expect(verticalRange.reached).toBeCloseTo(verticalRange.available, 0);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);

  await hide.click();
  await page.setViewportSize({ width: 767, height: 568 });
  await expect(show).toBeVisible();
  await expect(scroller).toBeHidden();
  await page.setViewportSize({ width: 768, height: 568 });
  await expect(show).toBeHidden();
  await expect(scroller).toBeVisible();
  await expect(scroller).toHaveCSS("height", "320px");
});

test("wide metadata columns can be reached without scrolling the phone page sideways", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/iframe.html?id=level-editor-level-metadata--earth-farm-narrow&viewMode=story");
  await expect(page.getByRole("heading", { name: "Level Metadata" })).toBeVisible();
  const table = page.getByRole("table").filter({
    has: page.getByRole("columnheader", { name: "Original default" }),
  });
  const scroller = table.locator("..");
  await expect(scroller).toHaveCSS("overflow-x", "auto");
  const scrollRange = await scroller.evaluate((element) => {
    const available = element.scrollWidth - element.clientWidth;
    element.scrollLeft = available;
    return { available, reached: element.scrollLeft };
  });
  expect(scrollRange.available).toBeGreaterThan(0);
  expect(scrollRange.reached).toBeCloseTo(scrollRange.available, 0);
  expect(await page.evaluate(() =>
    document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )).toBeLessThanOrEqual(1);
});
