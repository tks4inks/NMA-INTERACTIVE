import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { lessons as trackA } from "../../content/prep/a/lessons";
import { lessons as trackB } from "../../content/prep/b/lessons";
import { board } from "../../content/prep/a/board";
import { questions } from "../../src/labs/zoom-levels/sim";
import { shapes, machines } from "../../src/labs/mystery-machines/sim";
import { events } from "../../src/labs/powers-of-ten/sim";
import { orders } from "../../src/labs/sum-boxes/sim";
import { moves } from "../../src/labs/voltage-meter/sim";
import { missions, tools } from "../../src/labs/choose-a-tool/sim";

const lessons = [...trackA, ...trackB];
const code = (id: string) => id.replace("prep-", "");
const main = (page: Page) => page.locator("main");
const goOn = (page: Page) => page.getByRole("button", { name: /^(Continue|Pin it to your board)$/ }).click();

/** Saved progress in which every open lesson is finished. */
function finishedTrack() {
  const beats = lessons.flatMap((l) => l.beats.map((b) => [`${code(l.id).toUpperCase()}/${b.id}`, true]));
  const clues = lessons.flatMap((l) => l.beats.flatMap((b) => (b.kind === "clue" ? [b.clueId] : [])));
  return { version: 1, finished: Object.fromEntries(beats), picks: {}, answers: {}, hints: {}, goals: {}, clues, stars: [], practised: [], boards: [], attempts: [] };
}
const startWith = (page: Page, progress: object) =>
  page.addInitScript((p) => {
    if (!localStorage.getItem("nma-progress")) localStorage.setItem("nma-progress", p);
  }, JSON.stringify(progress));

/** Slides a range input to a value, as a learner dragging it would. */
const slide = (page: Page, name: string, value: number) => page.getByRole("slider", { name, exact: true }).fill(String(value));

async function noFaults(page: Page, where: string) {
  // A clue card fades in. Judge it once it has landed.
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(violations.map((v) => `${where}: ${v.id} ${v.nodes[0]?.html}`)).toEqual([]);
}

/** Gets everything wrong and opens every hint. Every lesson must still give its clue. */
for (const lesson of lessons)
  test(`${lesson.id}: a learner who gets everything wrong still earns the clue`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(`./#/lesson/${code(lesson.id)}`);
    await page.getByRole("button", { name: "Start the lesson" }).click();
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
          await page.getByRole("button", { name: part.show + (part.low ?? "") + (part.high ?? ""), exact: true }).first().click();
          await expect(main(page)).toContainText(part.means);
          await expect(page.locator(".slider.lit")).toHaveCount(part.lab ? 1 : 0);
        }
      await noFaults(page, `${lesson.id}/${beat.id}`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${beat.id} fits a phone`).toBe(360);
      await goOn(page);
    }
    await expect(page.getByText("Exercise 1 of 8")).toBeVisible();
    await noFaults(page, `${lesson.id}/practice`);
    await page.goto("./#/notebook");
    const clue = lesson.beats.find((b) => b.kind === "clue")!;
    await expect(main(page)).toContainText("text" in clue ? clue.text : "");
    await expect(main(page)).toContainText("0 insight stars");
  });

/** What a learner does to reach each lab's goal, using its real controls. */
const solve: Record<string, (page: Page) => Promise<void>> = {
  "zoom-levels": async (page) => {
    await page.getByRole("button", { name: "Ask it here" }).click(); // the first question does fit the first view
    for (const q of questions.slice(1)) {
      await slide(page, "Zoom", (q.zoom + 1) % 5);
      await page.getByRole("button", { name: "Ask it here" }).click();
      await expect(page.getByText(q.ask)).toBeVisible();
      await slide(page, "Zoom", q.zoom);
      await page.getByRole("button", { name: "Ask it here" }).click();
    }
  },
  "spike-threshold": (page) => slide(page, "Push", 10),
  "go-and-stop": async (page) => {
    await slide(page, "Go messages", 10);
    await slide(page, "Stop messages", 10);
  },
  "faint-pictures": async (page) => {
    for (let i = 0; i < 6; i++) {
      await slide(page, "Strength", i);
      await page.getByRole("button", { name: "Show it 20 times" }).click();
    }
  },
  "plan-the-day": async (page) => {
    const starts = ["Ask:", "Predict:", "Design", "Train", "Compare", "Share"];
    for (const [target, start] of starts.entries())
      for (let i = 0; i < 6; i++) {
        const row = page.locator(".day-cards li").nth(target);
        if ((await row.innerText()).startsWith(start)) break;
        await page.getByRole("button", { name: `Move up: ${start}` }).click();
      }
  },
  "choose-a-tool": async (page) => {
    for (const m of missions) {
      const name = (id: string) => tools.find((t) => t.id === id)!.name;
      const misfit = tools.find((t) => !m.fits.includes(t.id))!;
      const list = page.getByRole("list", { name: "Tools" });
      await list.getByRole("button", { name: misfit.name }).click();
      await expect(page.getByText(m.ask[misfit.id])).toBeVisible();
      await list.getByRole("button", { name: name(m.fits[0]!) }).click();
    }
  },
  "tilted-stripes": async (page) => {
    for (const tilt of [0, 30, 60, 90, 120]) {
      await slide(page, "Tilt", tilt);
      await page.getByRole("button", { name: "Count spikes" }).click();
    }
  },
  "voltage-meter": async (page) => {
    await page.getByRole("button", { name: "Check this spot" }).click(); // no move ends where the first one starts
    await expect(page.getByText(moves[0].ask)).toBeVisible();
    for (const m of moves) {
      await slide(page, "Voltage", m.to);
      await page.getByRole("button", { name: "Check this spot" }).click();
    }
  },
  "powers-of-ten": async (page) => {
    for (const e of events) {
      await slide(page, "Power of ten", 3); // nothing on the list lasts this long
      await page.getByRole("button", { name: "Place it here" }).click();
      await expect(page.getByText(e.ask)).toBeVisible();
      await slide(page, "Power of ten", e.power);
      await page.getByRole("button", { name: "Place it here" }).click();
    }
  },
  "letter-machine": async (page) => {
    const answers = [["Push", 10], ["Push", 8], ["Grip", 5], ["Rest", -65]] as const;
    for (const [name, value] of answers) {
      await page.getByRole("button", { name: "Try it" }).click();
      await expect(page.getByText(/^It reaches/)).toBeVisible();
      await slide(page, name, value);
      await page.getByRole("button", { name: "Try it" }).click();
      await page.getByRole("button", { name: /^(Next request|Free all the sliders)$/ }).click();
    }
    await slide(page, "Push", 3); // every slider is free at the end
  },
  "stretched-axis": async (page) => {
    await slide(page, "Axis starts at", 0);
    await expect(page.getByText("You did it.")).toHaveCount(0); // the axis must fool the eye first
    await slide(page, "Axis starts at", 46);
    await slide(page, "Axis starts at", 0);
  },
  "mystery-machines": async (page) => {
    for (const m of machines) {
      await page.getByRole("button", { name: m.shape }).click();
      await expect(page.getByText("Can you be sure yet?")).toBeVisible();
      for (const x of [0, 3, 6, 10]) {
        await slide(page, "Input", x);
        await page.getByRole("button", { name: "Run the machine" }).click();
      }
      await page.getByRole("button", { name: shapes.find((s) => s !== m.shape)! }).click();
      await page.getByRole("button", { name: m.shape }).click();
    }
  },
  "halve-and-double": async (page) => {
    await slide(page, "Steps", 6);
    await page.getByRole("button", { name: "Growing" }).click();
    await slide(page, "Steps", 6);
    await page.getByLabel("Count doublings instead").check();
  },
  "sum-boxes": async (page) => {
    for (const { want, ask } of orders) {
      await slide(page, "Start at i", 5);
      await page.getByRole("button", { name: "Send it" }).click();
      await expect(page.getByText(ask)).toBeVisible();
      await slide(page, "Start at i", want.from);
      await slide(page, "Stop at", want.to);
      await page.getByLabel("Share the total out equally").setChecked(want.shared);
      await page.getByRole("button", { name: "Send it" }).click();
    }
  },
};

for (const lesson of lessons) {
  const lab = lesson.beats.find((b) => b.kind === "lab")!;
  const name = "lab" in lab ? lab.lab : "";
  test(`the ${name} lab can be solved with its own controls`, async ({ page }) => {
    await startWith(page, finishedTrack());
    await page.goto(`./#/lesson/${code(lesson.id)}/${lab.id}`);
    await expect(page.getByText("You did it.")).toHaveCount(0);
    await solve[name]!(page);
    await expect(page.getByText("You did it.")).toBeVisible();
  });
}

test("the cartoon plays with sound, can be moved, and ends", async ({ page }) => {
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

test("without its sound file, the cartoon still plays", async ({ page }) => {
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
      await page.getByRole("textbox").fill(String(right ? task.answer.value : 999));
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
  await expect(page.getByText("14 of 14 open lessons finished.")).toBeVisible();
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
