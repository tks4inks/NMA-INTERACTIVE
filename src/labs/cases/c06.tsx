import { Chart, curve } from "../../components/Chart";
import { makeLab, slider } from "../make";
import * as sim from "./c06.sim";

const show = (n: number, places = 2) => String(Number(n.toFixed(places))).replace(/^-/, "−").replace(/^−0$/, "0");
const active = { label: "Activity now", min: 0, max: 1, ticks: [0, 0.5, 1] };
const gap = (self: number, push: number, r: number) => sim.answer(self * r + push) - r;

const wantsAndIs = makeLab({
  controls: { self: slider("How much the crowd excites itself", 0, 0, 6, 0.5), push: slider("Push from outside", 0.5, 0, 3, 0.25), now: slider("Your guess: activity now", 0.5, 0, 1, 0.01) },
  view: ({ self, push, now }) => <Chart summary={`A curve for the activity the crowd wants, and a diagonal for the activity it has. They meet ${sim.resting(self, push).length} times.`} x={active} y={{ label: "Activity it wants", min: 0, max: 1, ticks: [0, 0.5, 1] }} lines={[{ points: [[0, 0], [1, 1]], tone: "other", dashed: true }, { points: curve((r) => sim.answer(self * r + push), 0, 1) }]} dots={[{ at: [now, sim.answer(self * now + push)] }]} marks={[{ x: now }]} />,
  read: ({ self, push, now }) => ({ "It is at": show(now), "It wants to be at": show(sim.answer(self * now + push)), "So it will": Math.abs(gap(self, push, now)) < 0.006 ? "stay" : gap(self, push, now) > 0 ? "rise" : "fall", "Meeting places": sim.resting(self, push).length }),
  missions: [
    { text: "Set the push to 2.5, with no self-excitement. Find the activity at which the crowd stays put.", ok: ({ self, push, now }) => !self && push === 2.5 && Math.abs(gap(self, push, now)) < 0.006, solve: { push: 2.5, now: 0.38 }, yes: "Where the curve meets the diagonal, \"wants\" equals \"is\". The cells still fire there. Only the level has stopped changing.", ask: "Is the dot above the dashed line, or below it? Which way will the activity go?" },
    { text: "Let the crowd excite itself, until there are three meeting places.", ok: ({ self, push }) => sim.resting(self, push).length === 3, solve: { self: 5, push: 0.5 }, yes: "Three places to stop, for one and the same input. Loud, quiet, and one in between.", ask: "The curve needs a steep S to cross the line three times. What makes it steeper? And is the push too strong?" },
    { text: "Keep the self-excitement, and leave the crowd no choice but to be loud: one meeting place, above 0.8.", ok: ({ self, push }) => { const r = sim.resting(self, push); return self >= 4 && r.length === 1 && r[0]! > 0.8; }, solve: { push: 1.5 }, yes: "The quiet meeting place is gone. And even now, the activity stops below 1. It doesn't grow for ever.", ask: "What lifts the whole curve, so that it no longer touches the line down low?" },
  ],
  after: "All three are done. Why does the activity not run away, although every cell excites the others?",
});

const dropTheBall = makeLab({
  controls: { start: slider("Activity at the start", 0.2, 0, 1, 0.01) },
  view: ({ start }) => <><Chart tall={210} summary={`The activity over time from a start at ${start}. It ends near ${show(sim.crowd(5, 0.5, start).at(-1)![1])}.`} x={{ label: "Time", min: 0, max: 12, ticks: [0, 6, 12] }} y={{ label: "Activity", min: 0, max: 1, ticks: [0, 0.5, 1] }} lines={[...[0.1, 0.3, 0.6, 0.8, 1].map((s) => ({ points: sim.crowd(5, 0.5, s), tone: "faint" as const })), { points: sim.crowd(5, 0.5, start) }]} dots={[{ at: [0, start] }]} />
    <Chart tall={190} summary="How fast the activity changes at each level. It is zero at three places." x={active} y={{ label: "Speed of change", min: -0.3, max: 0.3, ticks: [-0.3, 0, 0.3] }} lines={[{ points: curve((r) => gap(5, 0.5, r), 0, 1), tone: "other" }, { points: [[0, 0], [1, 0]], tone: "faint", dashed: true }]} dots={[{ at: [start, gap(5, 0.5, start)] }]} /></>,
  read: ({ start }) => ({ "First it": Math.abs(gap(5, 0.5, start)) < 0.002 ? "hardly moves" : gap(5, 0.5, start) > 0 ? "rises" : "falls", "It ends near": show(sim.crowd(5, 0.5, start, 40).at(-1)![1]) }),
  missions: [
    { text: "Same cells, same input. Find a start from which the crowd ends up loud.", ok: ({ start }) => sim.crowd(5, 0.5, start, 40).at(-1)![1] > 0.8, solve: { start: 0.7 }, yes: "Nothing changed but the start, and the end is a different one. The crowd remembers where it came from.", ask: "Does a start of 0.2 end loud? Try the other half." },
    { text: "Find the lowest start that still ends up loud.", ok: ({ start }) => start === 0.45, solve: { start: 0.45 }, yes: "0.45 climbs, and 0.44 falls. Between them lies a tipping point, like the top of a hill between two valleys.", ask: "Go down one step at a time. Where does the end flip?" },
    { text: "One step lower, at 0.44, watch the start of the path. Then find a start from which the crowd hardly moves at all, at the quiet end.", ok: ({ start }) => start === 0.04, solve: { start: 0.04 }, yes: "0.04 is a resting point that pulls. If you nudge it, it comes back. The one near 0.45 is a resting point too, but any nudge sends it away.", ask: "Where does the lower chart cross zero for the first time?" },
  ],
  after: "All three are done. Which of the three resting points would you never see in a recording?",
});

const withBrakes = makeLab({
  controls: { brake: slider("How hard the stop crowd brakes", 4.5, 0, 6, 0.5), toStop: slider("How hard go cells wake the stop crowd", 2, 2, 8, 1), push: slider("Push to the go crowd", 0.8, 0.4, 1.2, 0.4) },
  view: ({ brake, toStop, push }) => { const path = sim.goStop(toStop, brake, push); return <><Chart tall={210} summary={`The go crowd and the stop crowd over time. The go crowd still swings by ${show(sim.swing(path))} at the end.`} x={{ label: "Time", min: 0, max: 100, ticks: [0, 50, 100] }} y={{ label: "Activity", min: 0, max: 1, ticks: [0, 0.5, 1] }} lines={[{ points: path.map(([, i], t) => [t / 10, i] as const), tone: "other", dashed: true }, { points: path.map(([e], t) => [t / 10, e] as const) }]} />
    <Chart tall={210} summary="The same path on a map, with the go crowd across and the stop crowd up." x={{ label: "Go crowd", min: 0, max: 1, ticks: [0, 0.5, 1] }} y={{ label: "Stop crowd", min: 0, max: 1, ticks: [0, 0.5, 1] }} lines={[{ points: path }]} dots={[{ at: path[0]!, tone: "other" }]} /></>; },
  read: ({ brake, toStop, push }) => { const path = sim.goStop(toStop, brake, push); const s = sim.swing(path); return { "Go crowd at the end": s > 0.1 ? "it keeps swinging" : show(path.at(-1)![0]), "Swing": show(s) }; },
  missions: [
    { text: "The stop crowd (dashed) sleeps, so the go crowd is stuck near its top. Wake the stop crowd until the pair starts to swing for ever.", ok: ({ brake, toStop, push }) => sim.swing(sim.goStop(toStop, brake, push)) > 0.5, solve: { toStop: 6 }, yes: "Go wakes stop. Stop quietens go. With go quiet, stop falls asleep, and go wakes again. A rhythm, and nobody is conducting.", ask: "Which slider lets the go cells wake the stop cells?" },
    { text: "Keep the stop crowd awake, and calm the swinging: both crowds settle, with the go crowd between 0.6 and 0.9.", ok: ({ brake, toStop, push }) => { const p = sim.goStop(toStop, brake, push); return toStop >= 6 && sim.swing(p) < 0.05 && p.at(-1)![0] > 0.6 && p.at(-1)![0] < 0.9; }, solve: { brake: 3 }, yes: "A softer brake, and the two hold each other in balance. The go crowd stays active, but below its top.", ask: "Swinging needs a hard brake. What if you ease off a little?" },
    { text: "Cut the brake completely.", ok: ({ brake, toStop }) => brake === 0 && toStop >= 6, solve: { brake: 0 }, yes: "The go crowd shoots to its ceiling and stays there. In a real brain, runaway excitement like this is one part of a seizure.", ask: "Which slider is the brake?" },
  ],
  after: "All three are done. The stop cells made calm, and they made waves. So what is inhibition for?",
});

const quiet = sim.resting(5, 0.5)[0]!;
const loud = sim.resting(5, 0.5)[2]!;
const holdThatThought = makeLab({
  controls: { size: slider("Size of the pulse", 1, -3, 3, 0.5), long: slider("Length of the pulse", 1, 0.5, 4, 0.5), from: slider("The crowd begins", 0, 0, 1, 1, (v) => (v ? "loud" : "quiet")) },
  view: ({ size, long, from }) => <Chart summary={`The crowd gets a pulse of ${size} for ${long} time units, then nothing more. It ends at ${show(sim.crowd(5, 0.5, from ? loud : quiet, 20, (t) => (t >= 2 && t < 2 + long ? size : 0)).at(-1)![1])}.`} x={{ label: "Time", min: 0, max: 20, ticks: [0, 10, 20] }} y={{ label: "Activity", min: 0, max: 1, ticks: [0, 0.5, 1] }} bars={[{ from: 2, to: 2 + long, high: 1, tone: "faint" }]} lines={[{ points: sim.crowd(5, 0.5, from ? loud : quiet, 20, (t) => (t >= 2 && t < 2 + long ? size : 0)) }]} />,
  read: ({ size, long, from }) => ({ "Long after the pulse": show(sim.crowd(5, 0.5, from ? loud : quiet, 20, (t) => (t >= 2 && t < 2 + long ? size : 0)).at(-1)![1]) }),
  missions: [
    { text: "Give the quiet crowd a pulse that it still remembers long after the pulse is gone.", ok: ({ size, long, from }) => !from && sim.crowd(5, 0.5, quiet, 20, (t) => (t >= 2 && t < 2 + long ? size : 0)).at(-1)![1] > 0.8, solve: { size: 2 }, yes: "The pulse is over, and the crowd is still loud. It keeps itself going. A network like this can hold on to one yes or no.", ask: "The crowd has to pass its tipping point before the pulse ends. Is the pulse strong enough, or long enough?" },
    { text: "Now with a weak pulse, size 1. Make it stick anyway.", ok: ({ size, long, from }) => !from && size === 1 && sim.crowd(5, 0.5, quiet, 20, (t) => (t >= 2 && t < 2 + long ? size : 0)).at(-1)![1] > 0.8, solve: { size: 1, long: 3 }, yes: "Weak but long works too. What counts is whether it got over the hill.", ask: "It can't be stronger. What else can you change about it?" },
    { text: "Start with the loud crowd, and wipe its memory.", ok: ({ size, long, from }) => from === 1 && sim.crowd(5, 0.5, loud, 20, (t) => (t >= 2 && t < 2 + long ? size : 0)).at(-1)![1] < 0.2, solve: { from: 1, size: -3 }, yes: "A short pulse the other way, and it's quiet again. Set and reset, like a light switch.", ask: "What kind of pulse pushes the activity down?" },
  ],
  after: "All three are done. What would happen to this memory, if you added a lot of noise?",
});

export const labsC06 = { "wants-and-is": wantsAndIs, "drop-the-ball": dropTheBall, "with-brakes": withBrakes, "hold-that-thought": holdThatThought };
