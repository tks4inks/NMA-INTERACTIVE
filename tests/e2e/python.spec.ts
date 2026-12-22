import { expect, test, type Page } from "@playwright/test";
import { finishedTrack, main, noFaults, servePython, startWith } from "./helpers";

test.beforeEach(async ({ page }) => {
  await servePython(page);
  await startWith(page, finishedTrack());
});
const editor = (page: Page) => page.getByRole("textbox", { name: "Your Python code" });
async function type(page: Page, text: string) {
  await editor(page).click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.insertText(text);
}
const run = (page: Page) => page.getByRole("button", { name: "Run the code" }).click();
const slow = { timeout: 90_000 };

test("a learner runs code, meets a useful error, and gets it right", async ({ page }) => {
  test.setTimeout(150_000);
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("./#/lesson/c1/c1");
  await run(page);
  await expect(page.getByText("Which word sits between the quotes now?")).toBeVisible(slow);
  await noFaults(page, "code that is not right yet");
  await type(page, 'print("Hello, mouse)\nprint(2 + 3)');
  await run(page);
  await expect(page.getByText("Python stopped at line 1.")).toBeVisible();
  await noFaults(page, "code with an error");
  await type(page, 'print("Hello, mouse")\nprint(2 + 3)');
  await page.emulateMedia({ colorScheme: "dark" });
  await run(page);
  await expect(page.getByText("It works.")).toBeVisible();
  await noFaults(page, "code that works");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await page.reload();
  await expect(editor(page)).toContainText("Hello, mouse"); // the learner's code is still there
});

test("an endless loop is stopped, and the page still works", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto("./#/lesson/c1/c1");
  await type(page, "while True:\n    pass");
  await run(page);
  await expect(page.getByText("Is there a loop that never ends?")).toBeVisible(slow);
  await type(page, 'print("Hello, mouse")\nprint(2 + 3)');
  await run(page);
  await expect(page.getByText("It works.")).toBeVisible(slow);
});

test("without Python, the same task can be solved by sorting its lines", async ({ page }) => {
  await page.unrouteAll();
  await page.route("https://cdn.jsdelivr.net/**", (r) => r.abort());
  await page.goto("./#/lesson/c1/c1");
  await run(page);
  await page.getByRole("button", { name: "Put the lines in order instead" }).click();
  for (const line of ["# My first program", 'print("Hello, mouse")']) {
    const up = page.getByRole("button", { name: `Move up: ${line}` });
    for (let i = 0; i < 3 && (await up.getAttribute("aria-disabled")) !== "true"; i++) await up.click();
  }
  await page.getByRole("button", { name: "Move up: # My first program" }).click();
  await page.getByRole("button", { name: "Check the order" }).click();
  await expect(main(page)).toContainText("It works.");
});
