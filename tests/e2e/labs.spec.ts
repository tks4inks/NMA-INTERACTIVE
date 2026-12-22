import { expect, test, type Page } from "@playwright/test";
import { hunts } from "../../src/labs/bug-hunt/sim";
import { missions, tools } from "../../src/labs/choose-a-tool/sim";
import { faults } from "../../src/labs/error-clinic/sim";
import { shapes, machines } from "../../src/labs/mystery-machines/sim";
import { events } from "../../src/labs/powers-of-ten/sim";
import { orders } from "../../src/labs/sum-boxes/sim";
import { questionsIn, type ProgramId } from "../../src/labs/tracer/programs";
import { labs } from "../../src/labs/registry";
import { moves } from "../../src/labs/voltage-meter/sim";
import { questions } from "../../src/labs/zoom-levels/sim";
import { code, finishedTrack, lessons, slide, startWith } from "./helpers";

/** Labs with a list of requests: set the controls for each, then press the button. */
const BUTTON = /^Check /;
async function check(page: Page, button: string | RegExp, answers: (() => Promise<void>)[]) {
  for (const set of answers) {
    await set();
    await page.locator(".lab").getByRole("button", { name: button }).first().click();
  }
}
/** Steps through a program, and answers each question it stops at. */
const trace = (id: ProgramId) => async (page: Page) => {
  for (const q of questionsIn(id)) {
    while (!(await page.getByRole("button", { name: "Check and step" }).isVisible())) await page.getByRole("button", { name: "Run this line" }).click();
    await page.locator(".number-answer input").fill("999");
    await page.getByRole("button", { name: "Check and step" }).click();
    await expect(page.getByText(q.ask)).toBeVisible();
    await page.locator(".number-answer input").fill(q.answer);
    await page.getByRole("button", { name: "Check and step" }).click();
  }
};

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
  "error-clinic": async (page) => {
    for (const f of faults) {
      await slide(page, "Pointer", (f.to + 5) % f.line.length);
      await page.getByRole("button", { name: "Fix it here" }).click();
      await expect(page.getByText(f.ask)).toBeVisible();
      await slide(page, "Pointer", f.from);
      await page.getByRole("button", { name: "Fix it here" }).click();
    }
  },
  "trace-names": trace("names"),
  "trace-loop": trace("loop"),
  "trace-tool": trace("tool"),
  "pick-from-list": (page) => check(page, "Pick this one", [0, 3, 2, -1].map((i) => () => slide(page, "Number in the brackets", i))),
  "which-branch": (page) => check(page, "Check this voltage", [-55, -50, -60].map((v) => () => slide(page, "Voltage", v))),
  "bar-count": (page) => check(page, BUTTON, [5, 60].map((n) => () => slide(page, "Number of bars", n))),
  "step-the-voltage": (page) => check(page, BUTTON, ([[20, 1], [10, 40], [30, 20]] as const).map(([p, s]) => async () => { await slide(page, "Push", p); await slide(page, "Steps", s); })),
  "cut-a-slice": (page) => check(page, "Check the slice", ([[0, 3], [3, 6], [6, 8]] as const).map(([a, b]) => async () => { await slide(page, "Start at", a); await slide(page, "Stop before", b); await slide(page, "Start at", a); })),
  "rows-and-columns": (page) => check(page, "Check the answer", [
    async () => { await slide(page, "Row", 2); await slide(page, "Column", 1); },
    async () => { await page.getByRole("button", { name: "Whole row" }).click(); await slide(page, "Row", 0); },
    async () => { await page.getByRole("button", { name: "Whole column" }).click(); await slide(page, "Column", 3); },
  ]),
  "noisy-raster": (page) => check(page, BUTTON, ([[0, 1], [4, 1], [4, 13]] as const).map(([n, s]) => async () => { await slide(page, "Noise", n); await slide(page, "Seed", s); })),
  "rest-period": (page) => check(page, BUTTON, ([[200, 0], [200, 10]] as const).map(([p, r]) => async () => { await slide(page, "Push", p); await slide(page, "Refractory", r); })),
  "bug-hunt": (page) => check(page, "The bug is on this line", hunts.map((h) => () => slide(page, "Look after line", h.bug))),
  blueprint: (page) => {
    const push = async (name: string, times: number) => { for (let i = 0; i < times; i++) await page.getByRole("button", { name: `${name}.push(5)` }).click(); };
    return check(page, BUTTON, [() => push("a", 2), () => push("a", 2), async () => { await page.getByRole("button", { name: "Make two fresh neurons" }).click(); await push("a", 4); await push("b", 4); }]);
  },
};

/** Works through a lab built with makeLab, using the way the lab itself says each request can be met. */
const solveMade = (name: string) => async (page: Page) => {
  const { controls, missions, button = "Check" } = labs[name]!.spec!;
  for (const m of missions) {
    await page.getByRole("button", { name: button, exact: true }).click();
    await expect(page.getByText(m.ask)).toBeVisible();
    for (const [key, value] of Object.entries(m.solve)) {
      const c = controls[key]!;
      if (c.kind === "slider") await slide(page, c.label, value!);
      else await page.getByRole("group", { name: c.label, exact: true }).getByRole("button", { name: c.options[value!]!, exact: true }).click();
    }
    await page.getByRole("button", { name: button, exact: true }).click();
  }
};

for (const lesson of lessons) {
  const lab = lesson.beats.find((b) => b.kind === "lab")!;
  const name = "lab" in lab ? lab.lab : "";
  test(`the ${name} lab can be solved with its own controls`, async ({ page }) => {
    await startWith(page, finishedTrack());
    await page.goto(`./#/lesson/${code(lesson.id)}/${lab.id}`);
    await expect(page.getByText("You did it.")).toHaveCount(0);
    await (solve[name] ?? solveMade(name))(page);
    await expect(page.getByText("You did it.")).toBeVisible();
  });
}

