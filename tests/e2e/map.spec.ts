import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { tracks } from "../../src/engine/course";
import { caseContents } from "../../content/cases";
import { finishedTrack, noFaults, startWith } from "./helpers";

const open = tracks.filter((t) => t.status === "open").length + 2 + caseContents.length; // the Qualifying Case and the finale are always open

for (const colorScheme of ["light", "dark"] as const) {
  for (const path of ["#/", "#/about", "#/glossary", "#/notebook", "#/nowhere"]) {
    test(`${path} has no accessibility faults in the ${colorScheme} theme`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto(`./${path}`);
      await expect(page.locator("h1")).toBeVisible();
      await page.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)));
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(violations).toEqual([]);
    });
  }
}

test("lists every track and case, and only finished ones are open", async ({ page }) => {
  await page.goto("./");
  // 7 tracks, the Qualifying Case, 15 cases and the finale.
  await expect(page.locator("summary")).toHaveCount(24);
  await expect(page.getByText("Not open yet", { exact: true })).toHaveCount(24 - open);
});

test("works by keyboard alone", async ({ page }) => {
  await page.goto("./");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: /^Start here/ })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Show in NMA order")).toBeFocused();
  await page.keyboard.press("Space");
  await expect(page.getByRole("heading", { name: "NMA week 1" })).toBeVisible();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("link", { name: "From cells to a mind", exact: true })).toBeVisible();
});

test("fits a 360 px phone with every row open", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("./");
  await page.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)));
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test("remembers the chosen theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("./");
  await page.getByRole("button", { name: "Dark theme" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("button", { name: "Light theme" })).toBeVisible();
});

test("the map offers a second look on a later day, and it can be skipped", async ({ page }) => {
  await startWith(page, { ...finishedTrack(), looked: "2026-01-01" });
  await page.goto("./");
  await page.getByRole("link", { name: "Take a second look" }).click();
  await expect(page.getByText(/^Question 1 of 3/)).toBeVisible();
  await noFaults(page, "second look");
  await page.getByRole("link", { name: /^Skip:/ }).click();
  await page.goto("./");
  await expect(page.getByRole("link", { name: "Take a second look" })).toHaveCount(0);
});
