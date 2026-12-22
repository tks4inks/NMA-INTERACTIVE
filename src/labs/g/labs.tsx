import { Chart, curve } from "../../components/Chart";
import { makeLab, pickOne, slider } from "../make";
import * as sim from "./sim";

const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
const show = (n: number, places = 1) => String(Number(n.toFixed(places))).replace(/^-0$/, "0");

const dataOf = (solved: number) => (solved > 1 ? sim.noisyTrials : sim.trials);
const twoKnobs = makeLab({
  controls: { light: slider("Weight for the light", 0, -4, 4, 0.2), touch: slider("Weight for the touch", 0, -4, 4, 0.2) },
  view: ({ light, touch }, solved) => {
    const data = dataOf(solved);
    const guesses = data.map((t) => sim.total(t.x, [light, touch]));
    return <Chart summary={`Four trials. The cell gave ${data.map((t) => show(t.y)).join(", ")} extra spikes. You guess ${guesses.map((g) => show(g)).join(", ")}.`}
      x={{ label: "Light and touch in each trial", min: 0, max: 4, ticks: [] }} y={{ label: "Extra spikes", min: -6, max: 8, ticks: [-6, 0, 8] }} marks={[{ y: 0 }]}
      lines={data.map((t, i) => ({ points: [[i + 0.5, t.y], [i + 0.5, Math.max(-6, Math.min(8, guesses[i]!))]], dashed: true, tone: "faint" }))}
      dots={data.flatMap((t, i) => [{ at: [i + 0.5, t.y] as const, tone: "main" as const }, { at: [i + 0.5, Math.max(-6, Math.min(8, guesses[i]!))] as const, tone: "other" as const, small: true }])}
      labels={data.map((t, i) => ({ at: [i + 0.5, -5.2] as const, text: `${t.x[0]} and ${t.x[1]}` }))} />;
  },
  read: ({ light, touch }, solved) => ({ "Guess for the last trial": show(sim.total([2, 1], [light, touch])), "Error, over all four": show(sim.trialError(dataOf(solved), [light, touch]), 2) }),
  missions: [
    { text: "The first trial had light only. Make your guess for that one right.", ok: ({ light }) => near(light, 2), solve: { light: 2 }, yes: "One unit of light, two extra spikes. So the light's weight is 2.", ask: "The large dot is what the cell did. How many spikes does one unit of light bring?" },
    { text: "Now bring the error over all four trials down to 0.", ok: ({ light, touch }) => near(light, 2) && near(touch, -1), solve: { touch: -1 }, yes: "Touch holds this cell back, so its weight is −1. Two weights explain all four trials.", ask: "In the second trial, touch alone made the cell give one spike fewer. What weight says that?" },
    { text: "A noisy day: the same cell, new counts. Bring the error below 0.15.", ok: ({ light, touch }) => sim.trialError(sim.noisyTrials, [light, touch]) < 0.15, solve: { light: 2.6, touch: -2 }, yes: "This is about as low as it goes. No pair of weights hits all four noisy counts.", ask: "Change one weight until the error stops falling. Then do the same with the other. Could a second round help?" },
  ],
  after: "All three are done. Can you find any weights that bring the noisy error to 0?",
});

const fogDescent = makeLab({
  controls: { rate: slider("Step size", 0.1, 0.05, 1.2, 0.05), steps: slider("Steps", 1, 1, 20) },
  data: "none",
  view: ({ rate, steps }) => {
    const path = sim.descend(rate, steps);
    const seen = path.filter((w) => w > -4 && w < 10);
    return <Chart summary={`The error is a valley with its lowest point at weight 3. After ${steps} steps from 0, the weight is ${show(path.at(-1)!, 2)}.`}
      x={{ label: "Weight", min: -4, max: 10, ticks: [-4, 0, 3, 10] }} y={{ label: "Error", min: 0, max: 49, ticks: [0, 25, 49] }}
      lines={[{ points: curve(sim.errorAt, -4, 10), tone: "faint" }, { points: seen.map((w) => [w, sim.errorAt(w)] as const), tone: "other", dashed: true }]}
      dots={seen.map((w, i) => ({ at: [w, sim.errorAt(w)] as const, tone: i === path.length - 1 ? "main" as const : "other" as const, small: i !== path.length - 1 }))} />;
  },
  read: ({ rate, steps }) => { const w = sim.descend(rate, steps).at(-1)!; return { "Weight now": show(w, 2), "Slope here": show(2 * (w - sim.best), 2), Error: show(sim.errorAt(w), 2) }; },
  missions: [
    { text: "Keep the step size at 0.1. Take enough steps to bring the error below 0.01.", ok: ({ rate, steps }) => near(rate, 0.1) && sim.errorAt(sim.descend(rate, steps).at(-1)!) < 0.01, solve: { steps: 20 }, yes: "Each step got shorter by itself, because the slope got flatter near the bottom.", ask: "Is the slope still far from 0? What would more steps do?" },
    { text: "Get the error below 0.01 in 4 steps or fewer.", ok: ({ rate, steps }) => steps <= 4 && sim.errorAt(sim.descend(rate, steps).at(-1)!) < 0.01, solve: { rate: 0.5, steps: 4 }, yes: "A better step size saves a lot of walking.", ask: "Each step is the step size times the slope. How can four steps cover more ground?" },
    { text: "Now find a step size that ends further from 3 than it began.", ok: ({ rate, steps }) => Math.abs(sim.descend(rate, steps).at(-1)! - sim.best) > 3.01, solve: { rate: 1.1 }, yes: "Every step jumps over the valley and lands higher up the other side. That is a step too big.", ask: "What happens if a step carries you right across the valley?" },
  ],
  after: "All three are done. Try 0.9 with many steps. It bounces. Does it still arrive?",
});

const practiceExam = makeLab({
  controls: { bends: slider("Flexibility", 1, 1, 9), many: pickOne("Practice points", ["10 points", "40 points"]), see: pickOne("Hidden points", ["Keep hidden", "Show them"]) },
  view: ({ bends, many, see }) => {
    const points = sim.practice[many ? "many" : "few"];
    const f = sim.fitCurve(points, bends);
    return <Chart summary={`A curve with flexibility ${bends} drawn through ${points.length} practice points.${see ? " The twelve hidden points are shown as well." : ""}`}
      x={{ label: "Brightness", min: 0, max: 10 }} y={{ label: "Spikes a second", min: 0, max: 50 }}
      lines={[{ points: curve((x) => Math.max(0, Math.min(50, f(x))), 0, 10) }]} dots={[...points.map((at) => ({ at, tone: "main" as const, small: Boolean(many) })), ...(see ? sim.hidden.map((at) => ({ at, tone: "other" as const, small: true })) : [])]} />;
  },
  read: ({ bends, many, see }) => { const points = sim.practice[many ? "many" : "few"]; const f = sim.fitCurve(points, bends); return { "Error on practice points": show(sim.curveError(f, points)), "Error on hidden points": see ? show(sim.curveError(f, sim.hidden)) : "hidden" }; },
  missions: [
    { text: "With 10 practice points, get the practice error down to 0.", ok: ({ bends, many }) => !many && bends === 9, solve: { bends: 9 }, yes: "The curve goes through every practice point. A perfect mark. Or is it?", ask: "What lets a curve bend more often?" },
    { text: "Show the hidden points. Get their error below 22, with as little flexibility as you can.", ok: ({ bends, many, see }) => !many && bends === 3 && see === 1, solve: { bends: 3, see: 1 }, yes: "Its practice error is worse, and it does far better on points it never saw.", ask: "Go through the settings one by one. Which is the first that gets below 22?" },
    { text: "Go back to flexibility 9. Find another way to get the hidden error below 22.", ok: ({ bends, many, see }) => bends === 9 && many === 1 && see === 1, solve: { bends: 9, many: 1 }, yes: "With 40 points, there is much more to learn from, and far less room to memorise.", ask: "What else could you give a flexible curve, so that it can't chase single points?" },
  ],
  after: "All three are done. With 40 points, how much does flexibility still matter?",
});

const totalToChance = makeLab({
  controls: { weight: slider("Weight", 0.5, 0, 4, 0.5), bias: slider("Bias", 1.5, -3, 3, 0.5) },
  view: ({ weight, bias }) => (
    <Chart summary={`An S-shaped curve. The chance of right is ${Math.round(100 * sim.squash(bias))} percent with equal pictures, and ${Math.round(100 * sim.squash(2 * weight + bias))} percent when the right picture is 2 stronger.`}
      x={{ label: "How much stronger the right picture is", min: -3, max: 3, ticks: [-3, 0, 3] }} y={{ label: "Chance of right", min: 0, max: 1, ticks: [0, 0.5, 1] }}
      marks={[{ y: 0.5 }]} lines={[{ points: curve((x) => sim.squash(weight * x + bias), -3, 3) }]} dots={sim.choices.map((at) => ({ at, tone: "other", small: true }))} />
  ),
  read: ({ weight, bias }) => ({ "Total, right stronger by 2": show(2 * weight + bias), "Chance of right there": `${Math.round(100 * sim.squash(2 * weight + bias))}%`, "Chance with equal pictures": `${Math.round(100 * sim.squash(bias))}%` }),
  missions: [
    { text: "This mouse has no favourite side. With equal pictures, make the chance of right 50%.", ok: ({ bias }) => near(bias, 0), solve: { bias: 0 }, yes: "A total of 0 means a chance of one half. Neither side wins.", ask: "With equal pictures, the weight has nothing to work on. What is left of the total?" },
    { text: "Make it surer: with the right picture 2 stronger, a chance above 95%. Keep the 50%.", ok: ({ weight, bias }) => near(bias, 0) && sim.squash(2 * weight) > 0.95, solve: { weight: 2 }, yes: "A larger weight makes a steeper curve. It is never quite 100%.", ask: "Which control makes the curve steeper?" },
    { text: "Another mouse leans to the left. Keep the weight at 2. Make its chance of right about 27% with equal pictures.", ok: ({ weight, bias }) => near(weight, 2) && near(bias, -1), solve: { bias: -1 }, yes: "The bias is a push that is there before any picture appears.", ask: "Which way must the push go, so that right becomes less likely?" },
  ],
  after: "All three are done. Where does the leaning mouse reach 50%?",
});

export const labsG = { "two-weights": twoKnobs, "fog-descent": fogDescent, "practice-exam": practiceExam, "total-to-chance": totalToChance };
