import { expect, test, type Page } from "@playwright/test";
import { board } from "../../content/prep/a/board";
import { intros } from "../../content/intros";
import { codeOf } from "../../src/engine/codes";
import { code, finishedTrack, goOn, lessons, main, noFaults, projects, slide, startWith } from "./helpers";

const withIntro = new Set(intros.map((i) => i.lesson));

/** Gets everything wrong and opens every hint. Every lesson must still give its clue. */
for (const lesson of [...lessons, ...projects])
  test(`${lesson.id}: a learner who gets everything wrong still earns the clue`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(`./#/lesson/${code(lesson.id)}`);
    if (withIntro.has(codeOf(lesson.id))) await page.getByRole("button", { name: "Start the lesson" }).click();
    for (const beat of lesson.beats) {
      const theme = beat.kind === "lab" || beat.kind === "transfer" ? "dark" : "light";
      await page.emulateMedia({ colorScheme: theme });
      if (beat.kind === "predict" || beat.kind === "transfer") {
        const wrong = beat.options.filter((o) => !o.correct);
        for (const o of wrong) await page.getByRole("button", { name: o.text, exact: true }).click();
        await expect(main(page)).toContainText(wrong.at(-1)!.followUp);
      }
      if ("hints" in beat) {
        await page.getByRole("button", { name: "Open a hint" }).click();
        for (let i = 0; i < 3; i++) await page.getByRole("button", { name: /^Next hint/ }).click();
        await expect(main(page)).toContainText(beat.hints.walkthrough);
      }
      if (beat.kind === "explain") {
        await page.getByLabel(beat.ask).fill("I am not sure yet.");
        await page.getByRole("button", { name: "Compare with the key ideas" }).click();
      }
      if (beat.kind === "name" && beat.equation)
        for (const part of beat.equation.parts) {
          if (typeof part === "string") continue;
          await page.locator(".symbols").getByRole("button", { name: part.show + (part.low ?? "") + (part.high ?? ""), exact: true }).first().click();
          await expect(main(page)).toContainText(part.means);
          await expect(page.locator(".slider.lit, .button-row.lit")).toHaveCount(part.lab ? 1 : 0);
        }
      await noFaults(page, `${lesson.id}/${beat.id}`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${beat.id} fits a phone`).toBe(360);
      await goOn(page);
    }
    await expect(page.getByText(lesson.id.startsWith("prep-") ? "Exercise 1 of 8" : /^(Your clue is on the board|This page is now in your Case Report)\.$/)).toBeVisible();
    await noFaults(page, `${lesson.id}, last page`);
    if (projects.some((p) => p === lesson)) {
      await page.goto("./#/report");
      await expect(page.getByRole("heading", { name: lesson.title })).toBeVisible();
      await expect(main(page)).toContainText("I am not sure yet.");
      await noFaults(page, "report");
    }
    await page.goto("./#/notebook");
    const clue = lesson.beats.find((b) => b.kind === "clue")!;
    await expect(main(page)).toContainText("text" in clue ? clue.text : "");
    await expect(main(page)).toContainText("0 insight stars");
  });

test("the intro plays with sound, can be moved, and ends", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("./");
  await page.getByRole("link", { name: /^Start here/ }).click();
  await page.getByRole("button", { name: /^Play the intro/ }).click();
  const heard = () => page.locator("audio").evaluate((a: HTMLAudioElement) => a.currentTime);
  await expect.poll(heard).toBeGreaterThan(0.5);
  await expect(page.getByText("The sound could not play")).toHaveCount(0);
  await noFaults(page, "intro");
  await slide(page, "Place in the intro", 47.2);
  await expect(main(page)).toContainText("Every investigation here starts that way.");
  await expect(page.getByRole("button", { name: "Play again" })).toBeVisible({ timeout: 10_000 });
  expect(errors).toEqual([]);
});

test("without its sound file, the intro still plays", async ({ page }) => {
  await page.route("**/*.mp3", (r) => r.abort());
  await page.goto("./#/lesson/a1");
  await page.getByRole("button", { name: /^Play the intro/ }).click();
  await expect(page.getByText("The sound could not play")).toBeVisible();
  await expect.poll(() => page.getByRole("slider").inputValue().then(Number)).toBeGreaterThan(0.5);
});

test("a whole lesson works by keyboard, keeps its place, and gives a star", async ({ page }) => {
  const press = async (name: string | RegExp) => {
    await page.getByRole("button", { name, exact: typeof name === "string" }).focus();
    await page.keyboard.press("Enter");
  };
  await page.goto("./#/lesson/a2");
  await press("Start the lesson");
  await expect(main(page)).toBeFocused();
  await press("Continue");
  await press("The pulses come more often.");
  await press("Continue");
  await page.getByRole("slider", { name: "Push" }).focus();
  await page.keyboard.press("End");
  await press("Continue");
  await expect(main(page)).toContainText("The pulses come more often.");
  await page.reload();
  await expect(page.getByRole("heading", { name: "What the lab showed" })).toBeVisible();
  await press("Continue");
  await press("Compare with the key ideas");
  await press("Continue");
  await press("threshold");
  await expect(page.getByText("The voltage at which a neuron fires a spike.")).toBeVisible();
  await page.keyboard.press("Escape");
  await press("Continue");
  await press("It fires no spike and drifts back to rest.");
  await expect(page.getByText("You earned an insight star")).toBeVisible();
  await press("Continue");
  await press("Pin it to your board");
  await expect(page.getByText("Exercise 1 of 8")).toBeVisible();
});

test("steps that are not open yet send the learner to the right place", async ({ page }) => {
  await page.goto("./#/lesson/a1/z1");
  await expect(page.getByText("The whole team wants to know why.")).toBeVisible();
});

test("the clue board counts what is off, asks a question, and can be solved", async ({ page }) => {
  await startWith(page, finishedTrack());
  await page.goto("./#/track/a/board");
  const cards = page.getByRole("list", { name: "Cards" });
  const texts = Object.fromEntries(lessons.flatMap((l) => l.beats.flatMap((b) => (b.kind === "clue" ? [[b.clueId, b.text]] : []))));
  await cards.getByRole("button", { name: board.decoys[0]!.text }).click();
  for (const b of board.blanks.slice(1)) await cards.getByRole("button", { name: texts[b.answer] }).click();
  await noFaults(page, "board");
  await page.getByRole("button", { name: "Check the report" }).click();
  await expect(main(page)).toContainText("1 of 5 need another look.");
  await expect(main(page)).toContainText(board.blanks[0]!.ask);
  await cards.getByRole("button", { name: texts[board.blanks[0]!.answer] }).click();
  await page.getByRole("button", { name: "Check the report" }).click();
  await expect(page.getByText("Your report is ready.")).toBeVisible();
});

/** Answers one Checkpoint task. The right answer comes from the walkthrough of an identical task. */
async function sitCheckpoint(page: Page, right: boolean, seed: number) {
  const { checkpointSet } = await import("../../src/engine/practice");
  const { practice } = await import("../../content/prep/a/practice");
  await page.evaluate((s) => { Math.random = () => s / 2 ** 31; }, seed);
  await page.getByRole("button", { name: /^(Start the Checkpoint|Try again)/ }).click();
  for (const task of checkpointSet(practice, seed)) {
    await expect(main(page)).toContainText(task.prompt);
    if (task.answer.kind === "choice") {
      const option = task.answer.options.find((o) => o.correct === right)!;
      await page.getByRole("list", { name: "Answers" }).getByRole("button", { name: option.text, exact: true }).click();
    } else {
      await page.getByRole("textbox").fill(String(right && task.answer.kind === "number" ? task.answer.value : 999));
      await page.getByRole("button", { name: "Check", exact: true }).click();
    }
    await page.getByRole("button", { name: /^(Next task|See how you did)$/ }).click();
  }
}

test("a failed Checkpoint points to the lessons, and a retake can pass", async ({ page }) => {
  await page.goto("./#/track/a/checkpoint");
  await noFaults(page, "checkpoint start");
  await sitCheckpoint(page, false, 12345);
  await expect(page.getByText("Not there yet")).toBeVisible();
  await noFaults(page, "checkpoint result");
  await page.getByRole("link", { name: "Go back to A3, How neurons talk" }).click();
  await expect(page.getByRole("heading", { name: "How can one brain cell quiet another?" })).toBeVisible();
  await page.goto("./#/track/a/checkpoint");
  await sitCheckpoint(page, true, 67890);
  await expect(page.getByText("You passed.")).toBeVisible();
  await page.getByRole("link", { name: "Back to the map" }).click();
  await expect(page.getByText("Complete", { exact: true })).toBeVisible();
});

test("progress can be saved to a file, erased and brought back", async ({ page }) => {
  await startWith(page, finishedTrack());
  await page.goto("./#/notebook");
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Save a backup file" }).click()]);
  const file = await download.path();
  await page.getByRole("button", { name: "Erase my progress" }).click();
  await page.getByRole("button", { name: "Yes, erase everything" }).click();
  await expect(page.getByText("No clues yet.")).toBeVisible();
  await page.getByLabel("Load a backup file").setInputFiles({ name: "x.json", mimeType: "application/json", buffer: Buffer.from("{}") });
  await expect(page.getByText("nothing was changed")).toBeVisible();
  await page.getByLabel("Load a backup file").setInputFiles(file);
  const all = lessons.length + projects.length;
  await expect(page.getByText(`${all} of ${all} open lessons finished.`)).toBeVisible();
});

test("a browser that blocks saving gets a warning, and lessons still work", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get: () => { throw new Error("blocked"); } });
  });
  await page.goto("./#/lesson/a1");
  await expect(page.getByRole("alert")).toContainText("not letting the site save");
  await page.getByRole("button", { name: "Start the lesson" }).click();
  await expect(page.getByText("The whole team wants to know why.")).toBeVisible();
});
