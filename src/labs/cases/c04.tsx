import { Chart, curve } from "../../components/Chart";
import { makeLab, pickOne, slider } from "../make";
import { mean } from "./c01.sim";
import * as sim from "./c04.sim";

const show = (n: number, places = 1) => String(Number(n.toFixed(places))).replace(/^-/, "−").replace(/^−0$/, "0");

const bathSteps = makeLab({
  controls: { leak: slider("Leaks away each minute", 20, 5, 90, 5, (v) => `${v}%`), dt: slider("Minutes in one step", 5, 0.25, 5, 0.25) },
  view: ({ leak, dt }) => <Chart summary={`Water in a leaking bath, in steps of ${dt} minutes, beside the smooth curve. The steps are off by up to ${show(sim.offBy(leak / 100, dt))} litres.`} x={{ label: "Minutes", min: 0, max: 20, ticks: [0, 5, 10, 15, 20] }} y={{ label: "Litres in the bath", min: -100, max: 100, ticks: [-100, 0, 100] }}
    lines={[{ points: curve((t) => sim.smoothBath(leak / 100, t), 0, 20), tone: "other", dashed: true }, { points: sim.bath(leak / 100, dt).map(([t, x]) => [t, Math.max(-100, Math.min(100, x))] as const) }]} dots={sim.bath(leak / 100, dt).filter(([, x]) => Math.abs(x) <= 100).map((at) => ({ at, small: true }))} />,
  read: ({ leak, dt }) => ({ "Each step multiplies the water by": show(1 - (leak / 100) * dt, 2), "Largest miss": `${show(sim.offBy(leak / 100, dt))} litres` }),
  missions: [
    { text: "The dashed curve is a real bath. Find the largest step that stays within 2 litres of it, at a leak of 20%.", ok: ({ leak, dt }) => leak === 20 && dt === 0.5, solve: { dt: 0.5 }, yes: "Forty small steps, and you can hardly see the difference. The rule was the same at every step.", ask: "Is the largest miss still above 2? Are your steps small enough?" },
    { text: "Same bath, careless helper: make one step empty it completely, or worse.", ok: ({ leak, dt }) => (leak / 100) * dt >= 1 && leak === 20, solve: { dt: 5 }, yes: "A share of 20% a minute, for 5 minutes, makes 100%. A real bath slows down as it empties. The big step didn't notice.", ask: "How many steps of 20% does it take to reach 100%?" },
    { text: "Now make the bath swing between full and less than empty, more wildly at each step.", ok: ({ leak, dt }) => (leak / 100) * dt > 2, solve: { leak: 50 }, yes: "Minus 150 litres of water! The bath is fine. The calculation blew up, because the step was too big.", ask: "The number that multiplies the water must drop below −1. What makes it drop?" },
  ],
  after: "All three are done. How could you tell whether a wild result comes from the system or from your steps?",
});

const range = 3;
const grid = [-2.4, -1.2, 0, 1.2, 2.4];
const tableFate = makeLab({
  controls: { self: slider("Each one on itself", 0.2, -0.6, 0.6, 0.1), toStop: slider("Go cell on stop cell", 0, -1.5, 1.5, 0.25), toGo: slider("Stop cell on go cell", 0, -1.5, 1.5, 0.25) },
  view: ({ self, toStop, toGo }) => {
    const path = sim.linked(self, toStop, toGo).filter(([x, y]) => Math.abs(x) <= range && Math.abs(y) <= range);
    return (
      <>
        <table className="grid-table"><caption>The table: how each value changes the next moment</caption><thead><tr><td /><th scope="col">from go</th><th scope="col">from stop</th></tr></thead><tbody><tr><th scope="row">to go</th><td>{show(self, 2)}</td><td>{show(toGo, 2)}</td></tr><tr><th scope="row">to stop</th><td>{show(toStop, 2)}</td><td>{show(self, 2)}</td></tr></tbody></table>
        <Chart square summary="A map with the go cell across and the stop cell up. Arrows show where each place is pushed, and a line shows the path from one start." x={{ label: "Go cell", min: -range, max: range, ticks: [-3, 0, 3] }} y={{ label: "Stop cell", min: -range, max: range, ticks: [-3, 0, 3] }}
          arrows={grid.flatMap((x) => grid.map((y) => { const [dx, dy] = [self * x + toGo * y, toStop * x + self * y]; const size = Math.hypot(dx, dy); const k = size ? Math.min(0.9, 0.25 + size * 0.2) / size : 0; return { from: [x, y] as const, to: [x + dx * k, y + dy * k] as const, tone: "faint" as const }; }))}
          lines={[{ points: path }]} dots={[{ at: [1, 0.4], tone: "other" }]} />
      </>
    );
  },
  read: ({ self, toStop, toGo }) => { const f = sim.fate(self, toStop, toGo); return { "In the long run": f.grows > 1e-9 ? "it grows for ever" : f.grows < -1e-9 ? "it fades to 0" : "it neither grows nor fades", "Turning": f.turns ? "yes" : "no" }; },
  missions: [
    { text: "Both cells run away from 0. Make them settle, without any circling.", ok: ({ self, toStop, toGo }) => { const f = sim.fate(self, toStop, toGo); return f.grows < -1e-9 && !f.turns; }, solve: { self: -0.3 }, yes: "A minus on the diagonal pulls each cell back home. Every arrow now points towards the middle.", ask: "Look at the arrows. Which number pushes a cell away from 0?" },
    { text: "Make them circle for ever, neither growing nor fading.", ok: ({ self, toStop, toGo }) => { const f = sim.fate(self, toStop, toGo); return Math.abs(f.grows) < 1e-9 && f.turns > 0; }, solve: { self: 0, toStop: 1, toGo: -1 }, yes: "Go wakes stop, and stop quietens go. With opposite signs, the pair chases itself round and round.", ask: "Circling needs one plus and one minus between the cells. And what must each cell do to itself?" },
    { text: "Now make waves that grow: a circle that gets wider and wider.", ok: ({ self, toStop, toGo }) => { const f = sim.fate(self, toStop, toGo); return f.grows > 0.05 && f.turns > 0; }, solve: { self: 0.2 }, yes: "The links decide the turning. The diagonal decides the growing. Four numbers, and the whole future is in them.", ask: "It turns already. Which number makes everything bigger?" },
  ],
  after: "All three are done. Can you make it grow with both links positive, although each cell pulls itself back?",
});

const flickering = makeLab({
  controls: { open: slider("Chance to open, each millisecond", 0.2, 0.01, 0.4, 0.01), close: slider("Chance to close, each millisecond", 0.2, 0.01, 0.4, 0.01), count: pickOne("Channels", ["1 channel", "20 channels", "500 channels"]) },
  view: ({ open, close, count }) => { const many = [1, 20, 500][count]!; return <Chart summary={`The share of ${many} channels that is open, over 200 milliseconds. The dashed line is at ${show(100 * sim.balance(open, close))} percent.`} x={{ label: "Time in milliseconds", min: 0, max: 200, ticks: [0, 100, 200] }} y={{ label: "Share open", min: 0, max: 1, ticks: [0, 0.5, 1] }} lines={[{ points: sim.channels(many, open, close).map((v, t) => [t, v] as const) }]} marks={[{ y: sim.balance(open, close) }]} />; },
  read: ({ open, close, count }) => { const v = sim.channels([1, 20, 500][count]!, open, close); return { "Open, on average": `${show(100 * mean(v.slice(50)), 0)}% of the time`, "Balance": `${show(100 * sim.balance(open, close), 0)}%`, "Stays open for about": `${show(1 / close, 0)} ms` }; },
  missions: [
    { text: "One channel flips at random. Set the chances so that the balance is at 25%.", ok: ({ open, close }) => Math.abs(sim.balance(open, close) - 0.25) < 0.004, solve: { open: 0.1, close: 0.3 }, yes: "Closing is three times as likely as opening, so it's closed three times as often. Nobody can say when, though.", ask: "It should be closed three times as much as open. So which chance must be larger, and how many times?" },
    { text: "Keep the balance at 25%, and make each opening last about 20 milliseconds or more.", ok: ({ open, close }) => Math.abs(sim.balance(open, close) - 0.25) < 0.02 && close <= 0.05, solve: { open: 0.01, close: 0.03 }, yes: "The same balance, with far fewer flips. The balance depends on how the two chances compare, and the tempo on how large they are.", ask: "If it closes with a chance of 1 in 10, how long does it stay open on average?" },
    { text: "Watch 500 channels at once, flipping often: a closing chance of 0.3 or more, and a balance of 25%.", ok: ({ open, close, count }) => count === 2 && close >= 0.3 && Math.abs(sim.balance(open, close) - 0.25) < 0.02, solve: { count: 2, open: 0.1, close: 0.3 }, yes: "A nearly steady line, made of 500 gamblers. At balance, nothing stops: as many open as close.", ask: "Did you put both chances back up, with one three times the other?" },
  ],
  after: "All three are done. At balance, are the channels at rest?",
});

const homeAndAway = makeLab({
  controls: { keep: slider("Share of the distance kept at each step", 1, 0.5, 1, 0.01), kick: slider("Size of the random kicks", 1, 0, 3, 0.25) },
  view: ({ keep, kick }) => { const { paths, spreads } = sim.wander(keep, kick); const line = (k: number) => ({ points: spreads.map((s, t) => [t, k * s] as const), tone: "other" as const, dashed: true }); return <Chart summary={`Twenty paths that start at 0. After 60 steps, their spread is ${show(spreads[60]!)}.`} x={{ label: "Steps", min: 0, max: 60, ticks: [0, 20, 40, 60] }} y={{ label: "Distance from home", min: -15, max: 15, ticks: [-15, 0, 15] }} lines={[...paths.slice(0, 20).map((p) => ({ points: p.map((v, t) => [t, Math.max(-15, Math.min(15, v))] as const), tone: "faint" as const })), line(1), line(-1)]} />; },
  read: ({ keep, kick }) => { const { spreads } = sim.wander(keep, kick); return { "Spread after 30 steps": show(spreads[30]!), "Spread after 60 steps": show(spreads[60]!), "Where it settles": keep < 1 ? show(sim.settled(keep, kick)) : "never" }; },
  missions: [
    { text: "Without a pull home, the spread keeps growing. Add a pull, so that it settles at 2, give or take 0.1.", ok: ({ keep, kick }) => kick === 1 && Math.abs(sim.settled(keep, kick) - 2) <= 0.1, solve: { keep: 0.87 }, yes: "Kicks drive the walkers apart, and the pull brings them back. Where the two are equal, the spread stops growing.", ask: "Keeping less of the distance means a stronger pull. Does the spread settle higher or lower?" },
    { text: "Double the kicks to 2. Bring the spread back to about where it was: 2.3 or less.", ok: ({ keep, kick }) => kick === 2 && sim.settled(keep, kick) <= 2.32, solve: { kick: 2, keep: 0.5 }, yes: "Stronger kicks need a stronger pull. Two different walkers, one and the same spread.", ask: "How strong a pull can you make here?" },
    { text: "Turn the kicks off, and keep the pull. What is left?", ok: ({ keep, kick }) => kick === 0 && keep < 1, solve: { kick: 0 }, yes: "Nothing at all happens. They start at home, and nothing ever drives them away.", ask: "Which slider makes the kicks?" },
  ],
  after: "All three are done. A voltage near rest wanders like this. What plays the pull, and what plays the kicks?",
});

const lookBack = makeLab({
  controls: { last: slider("Weight on the last value", 0, 0, 1.6, 0.05), before: slider("Weight on the one before", 0, -1, 0.5, 0.05), part: pickOne("Score on", ["The first half", "The hidden second half"]) },
  view: ({ last, before, part }) => { const from = part ? 140 : 40; const g = sim.guesses(last, before); return <Chart summary="Fifty values of a trace that swings up and down, and the guess for each, made from the two values before it." x={{ label: "Time step", min: from, max: from + 50, ticks: [from, from + 25, from + 50] }} y={{ label: "Value", min: -4, max: 4, ticks: [-4, 0, 4] }} lines={[{ points: sim.history.slice(from, from + 51).map((v, i) => [from + i, v] as const), tone: "other" }, { points: g.slice(from, from + 51).map((v, i) => [from + i, Math.max(-4, Math.min(4, v))] as const) }]} />; },
  read: ({ last, before, part }) => ({ [part ? "Error on the hidden half" : "Error on the first half"]: show(sim.guessError(last, before, part === 1), 2) }),
  missions: [
    { text: "Guess each value from the last one only. Find the weight with the smallest error.", ok: ({ last, before, part }) => !part && before === 0 && sim.guessError(last, 0) < 0.5245, solve: { last: 0.7 }, yes: "The guess is always a bit closer to 0 than the last value. And it comes one step late. Look at the turns.", ask: "Try 0, then 0.5, then 1. Between which two is the error lowest?" },
    { text: "Now use the value before that, too. Bring the error below 0.35.", ok: ({ last, before, part }) => !part && sim.guessError(last, before) < 0.35, solve: { last: 1.2, before: -0.6 }, yes: "Two values tell you where it is and where it's heading. With a minus on the older one, the guess can turn in time.", ask: "The trace swings back. Should the older value count with a plus, or with a minus?" },
    { text: "Test your rule on the half it has never seen. Keep the error below 0.4.", ok: ({ last, before, part }) => part === 1 && sim.guessError(last, before, true) < 0.4, solve: { part: 1 }, yes: "It holds up. The hidden rule was 1.2 and −0.6, plus random kicks, and you read it off the history.", ask: "Did you switch the score to the hidden half?" },
  ],
  after: "All three are done. The error never reaches 0. Which part of the trace can no rule foresee?",
});

export const labsC04 = { "bath-steps": bathSteps, "table-fate": tableFate, "flickering-channels": flickering, "home-and-away": homeAndAway, "look-back": lookBack };
