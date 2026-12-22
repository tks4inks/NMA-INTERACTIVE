import { Chart, type Axis, type ChartProps } from "../../components/Chart";
import { makeLab, pickOne, slider } from "../make";
import * as sim from "./sim";

type V = sim.V;
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
const at = (a: V, b: V) => near(a[0], b[0]) && near(a[1], b[1]);
const show = (n: number, places = 1) => String(Number(n.toFixed(places))).replace(/^-0$/, "0");
const place = (v: V) => `(${show(v[0])}, ${show(v[1])})`;
const origin: V = [0, 0];

/** A square map, the same distance in every direction. */
function Plane({ far = 6, x = "Sideways", y = "Up", ...rest }: Omit<ChartProps, "x" | "y"> & { far?: number; x?: string; y?: string }) {
  const axis = (label: string): Axis => ({ label, min: -far, max: far, ticks: [-far, -far / 2, 0, far / 2, far] });
  return <Chart square x={axis(x)} y={axis(y)} {...rest} />;
}

const oneArrow = makeLab({
  controls: { x: slider("Neuron A", 2, -5, 5, 0.2), y: slider("Neuron B", 1, -5, 5, 0.2) },
  data: "none",
  view: ({ x, y }) => <Plane x="Neuron A" y="Neuron B" summary={`An arrow from the middle to ${x} for neuron A and ${y} for neuron B. Its length is ${show(sim.size([x, y]), 2)}.`} arrows={[{ from: origin, to: [x, y] }]} lines={[{ points: [[x, 0], [x, y], [0, y]], tone: "faint", dashed: true }]} />,
  read: ({ x, y }) => ({ Vector: place([x, y]), Length: show(sim.size([x, y]), 2) }),
  missions: [
    { text: "Neuron A fires 4 above normal, and B fires 3 below. Draw that.", ok: ({ x, y }) => near(x, 4) && near(y, -3), solve: { x: 4, y: -3 }, yes: "Two numbers, one arrow. Its length is 5.", ask: "Above normal goes right or up. Where does \"below\" go?" },
    { text: "Draw another arrow of length 5 that points up and to the right.", ok: ({ x, y }) => near(sim.size([x, y]), 5) && x > 0 && y > 0, solve: { x: 3, y: 4 }, yes: "Different numbers, the same length. Many arrows share a length.", ask: "3 squared plus 4 squared is 25. What is the root of 25?" },
    { text: "Shrink it to length 1, without changing its direction.", ok: ({ x, y }) => near(sim.size([x, y]), 1) && near(x * 4, y * 3) && x > 0, solve: { x: 0.6, y: 0.8 }, yes: "3 ÷ 5 and 4 ÷ 5. Dividing by the length leaves only the direction.", ask: "If your arrow was 3 and 4, what do you get when you divide both by its length?" },
  ],
  after: "All three are done. Try to make the length 0. What is left of the arrow?",
});

const [first, own]: V[] = [[2, 1], [-1, 2]];
const along: V = [-4, -2];
const mixArrows = makeLab({
  controls: { pair: pickOne("Second arrow", ["Goes its own way", "On the first one's line"]), a: slider("Amount of the first", 1, -3, 3, 0.5), b: slider("Amount of the second", 0, -3, 3, 0.5) },
  data: "none",
  view: ({ pair, a, b }, solved) => {
    const second = pair ? along : own!;
    const part = mix(a, 0, second);
    const end = mix(a, b, second);
    const goal = ([[3, 4], [-4, 3], [0, 0]] as V[])[Math.min(solved, 2)]!;
    return <Plane summary={`${a} of the first arrow and ${b} of the second end at ${place(end)}. The target is at ${place(goal)}.`} far={8}
      arrows={[{ from: origin, to: first!, tone: "faint" }, { from: origin, to: second, tone: "faint" }, { from: origin, to: part }, { from: part, to: end, tone: "other" }]}
      dots={[{ at: end, tone: "other" }]} labels={[{ at: [goal[0], goal[1] + (solved > 1 ? -1.4 : 0.6)], text: "target" }]} marks={[]} />;
  },
  read: ({ pair, a, b }) => ({ "You are at": place(mix(a, b, pair ? along : own!)) }),
  missions: [
    { text: "Reach the target at (3, 4).", ok: ({ pair, a, b }) => at(mix(a, b, pair ? along : own!), [3, 4]), solve: { a: 2, b: 1 }, yes: "Two of the first and one of the second, tip to tail.", ask: "Which arrow brings you to the right, and which one mostly up?" },
    { text: "Now reach (−4, 3). You may use an arrow backwards.", ok: ({ pair, a, b }) => at(mix(a, b, pair ? along : own!), [-4, 3]), solve: { a: -1, b: 2 }, yes: "With two arrows that go their own ways, you can reach any place on this map.", ask: "A minus amount turns an arrow round. Which of the two needs that?" },
    { text: "Put the second arrow on the first one's line. Get back to the start, with neither amount at 0.", ok: ({ pair, a, b }) => pair === 1 && a !== 0 && b !== 0 && at(mix(a, b, along), origin), solve: { pair: 1, a: 2, b: 1 }, yes: "They cancel out, because one arrow is a copy of the other. Everything you can reach lies on one line.", ask: "The second arrow is the first one, twice as long and backwards. How many of the first undo it?" },
  ],
  after: "All three are done. With both on one line, can you still reach (3, 4)?",
});
function mix(a: number, b: number, second: V) { return sim.mix(a, first!, b, second); }

const systems: [V, V][] = [[[1, 0], [0, 1]], [[1, 1], [-1, 1]]];
const goals: V[] = [[4, 2], [4, 2], [0, 4]];
const newDirections = makeLab({
  controls: { system: pickOne("Directions", ["Right and up", "The two slanted ones"]), a: slider("Along the first", 1, -5, 5), b: slider("Along the second", 1, -5, 5) },
  data: "none",
  view: ({ system, a, b }, solved) => {
    const [u, v] = systems[system]!;
    const goal = goals[Math.min(solved, 2)]!;
    const corner = sim.mix(a, u, 0, v);
    const end = sim.mix(a, u, b, v);
    return <Plane summary={`${a} along the first direction and ${b} along the second end at ${place(end)}. The point is at ${place(goal)}.`}
      arrows={[{ from: origin, to: corner }, { from: corner, to: end, tone: "other" }]} dots={[{ at: goal, tone: "main" }, { at: end, tone: "other", small: true }]} labels={[{ at: [goal[0], goal[1] + 0.6], text: "the point" }]} />;
  },
  read: ({ a, b }) => ({ "Your description": place([a, b]) }),
  missions: [
    { text: "Describe the point with Right and up.", ok: ({ system, a, b }) => system === 0 && a === 4 && b === 2, solve: { a: 4, b: 2 }, yes: "4 to the right, 2 up. That is the usual description.", ask: "How far right is it, and how far up?" },
    { text: "Same point, but use the two slanted directions.", ok: ({ system, a, b }) => system === 1 && a === 3 && b === -1, solve: { system: 1, a: 3, b: -1 }, yes: "The point never moved. Only its two numbers changed, from (4, 2) to (3, −1).", ask: "Go along the first until the point is straight across. Which way is it from there?" },
    { text: "The point has moved. Describe the new place with the slanted directions.", ok: ({ system, a, b }) => system === 1 && a === 2 && b === 2, solve: { system: 1, a: 2, b: 2 }, yes: "(2, 2) in the slanted directions is (0, 4) in the usual ones.", ask: "Which steps of the two arrows add up to straight up?" },
  ],
  after: "All three are done. Which directions would make the first point easiest to describe?",
});

const weights = sim.arrow(30);
const answer = (angle: number, strong: number) => sim.dot(weights, sim.arrow(angle, strong));
const weightedVote = makeLab({
  controls: { angle: slider("Direction", 90, 0, 350, 10, (v) => `${v} degrees`), strong: slider("Strength", 3, 1, 6) },
  view: ({ angle, strong }) => <Plane x="Input A" y="Input B" summary={`The weights point at 30 degrees. The input points at ${angle} degrees with strength ${strong}. The response is ${show(answer(angle, strong), 2)}.`}
    arrows={[{ from: origin, to: sim.arrow(30, 3), tone: "other", name: "weights" }, { from: origin, to: sim.arrow(angle, strong), name: angle > 0 && angle < 70 ? undefined : "input" }]}
    lines={[{ points: [sim.arrow(angle, strong), sim.arrow(30, answer(angle, strong))], tone: "faint", dashed: true }]} />,
  read: ({ angle, strong }) => ({ Response: show(answer(angle, strong), 2) }),
  missions: [
    { text: "Keep the strength at 3. Turn the input until the response is as high as it gets.", ok: ({ angle, strong }) => strong === 3 && angle === 30, solve: { angle: 30 }, yes: "The neuron answers most when the input points the same way as its weights.", ask: "Is the strength still 3? Compare the two arrows when the response is high." },
    { text: "Find a direction where the neuron does not respond at all, however strong the input is.", ok: ({ angle }) => angle === 120 || angle === 300, solve: { angle: 120 }, yes: "At a right angle, the votes for and against cancel. Try the strength slider now.", ask: "Watch the response fall towards 0 as you turn. What angle lies between the arrows then?" },
    { text: "Point the input at 90 degrees, and still get a response of 3.", ok: ({ angle, strong }) => angle === 90 && strong === 6, solve: { angle: 90, strong: 6 }, yes: "A strong, badly aimed input can match a weak, well aimed one. The response alone can't tell you which.", ask: "At 90 degrees, half of the strength counts. What strength gives 3?" },
  ],
  after: "All three are done. What does a response below 0 mean here?",
});

type Table = Record<"a" | "b" | "c" | "d", number>;
const table = ({ a, b, c, d }: Table): sim.M => [[a, b], [c, d]];
const Moved = ({ m, far = 6, faint }: { m: sim.M; far?: number; faint?: sim.M }) => <Plane far={far} summary={`The letter F, moved by the table with rows ${place(m[0])} and ${place(m[1])}.`}
  lines={[{ points: sim.letter.map((v) => (faint ? sim.move(faint, v) : v)), tone: "faint", dashed: true }, { points: sim.letter.map((v) => sim.move(m, v)) }]}
  arrows={[{ from: origin, to: sim.move(m, [1, 0]) }, { from: origin, to: sim.move(m, [0, 1]), tone: "other" }]} />;
const four = (step: number, far: number) => ({ a: slider("Top left", 1, -far, far, step), b: slider("Top right", 0, -far, far, step), c: slider("Bottom left", 0, -far, far, step), d: slider("Bottom right", 1, -far, far, step) });
const isTable = (m: sim.M) => (v: Table) => sim.same(table(v), m);

const moveSpace = makeLab({
  controls: four(0.5, 2),
  data: "none",
  view: (v) => <Moved m={table(v)} />,
  read: (v) => ({ "(1, 0) goes to": place([v.a, v.c]), "(0, 1) goes to": place([v.b, v.d]) }),
  missions: [
    { text: "Make the letter twice as big in both directions.", ok: isTable([[2, 0], [0, 2]]), solve: { a: 2, d: 2 }, yes: "The numbers from top left to bottom right stretch the two directions.", ask: "Where should the two small arrows end?" },
    { text: "Normal size again, but flipped, as in a mirror to its left.", ok: isTable([[-1, 0], [0, 1]]), solve: { a: -1, d: 1 }, yes: "Everything to the right goes to the left. Up stays up.", ask: "Which of the two arrows has to turn round?" },
    { text: "Turn the letter a quarter turn to the left, so that it lies on its back.", ok: isTable([[0, -1], [1, 0]]), solve: { a: 0, b: -1, c: 1, d: 0 }, yes: "Right became up, and up became left. The columns say where the two arrows go.", ask: "Where does \"right\" point after that turn? That is the left column. And \"up\"?" },
  ],
  after: "All three are done. The left column is where (1, 0) lands. What does the right column say?",
});

const names = ["Quarter turn left", "Mirror", "Stretch sideways"];
const goalMove = sim.chain(sim.moves[0]!, sim.moves[1]!);
const moveOrder = makeLab({
  controls: { one: pickOne("First move", names), two: pickOne("Second move", names) },
  data: "none",
  view: ({ one, two }, solved) => <Moved m={sim.chain(sim.moves[two]!, sim.moves[one]!)} faint={solved ? sim.chain(sim.moves[one]!, sim.moves[two]!) : goalMove} />,
  read: ({ one, two }, solved) => { const m = sim.chain(sim.moves[two]!, sim.moves[one]!); return { "One table for both": `${place(m[0])} over ${place(m[1])}`, ...(solved ? { "Other way round": sim.same(m, sim.chain(sim.moves[one]!, sim.moves[two]!)) ? "the same" : "different" } : {}) }; },
  missions: [
    { text: "The top buttons choose the first move, and the lower ones the second. Land the letter on the dashed one.", ok: ({ one, two }) => sim.same(sim.chain(sim.moves[two]!, sim.moves[one]!), goalMove), solve: { one: 1, two: 0 }, yes: "Mirror first, then turn. The other way round lands somewhere else.", ask: "You need one turn and one mirror. Did you try both orders?" },
    { text: "The dashed letter now shows the other order. Find two different moves whose order makes no difference.", ok: ({ one, two }) => one !== two && one + two === 3, solve: { one: 1, two: 2 }, yes: "The mirror and the stretch both work along the same line, so they don't get in each other's way.", ask: "Are the two moves different? Which ones leave \"up\" alone?" },
  ],
  after: "Both are done. In general, order matters. A pair where it doesn't is a special case.",
});

const undo = makeLab({
  controls: four(1, 3),
  data: "none",
  view: (v) => <Moved m={table(v)} far={8} />,
  read: (v) => ({ Determinant: show(sim.determinant(table(v))), "Can be undone": sim.determinant(table(v)) ? "yes" : "no" }),
  missions: [
    { text: "Make the area exactly 6 times as large.", ok: (v) => sim.determinant(table(v)) === 6, solve: { a: 2, d: 3 }, yes: "The determinant is 6: every area grows by 6.", ask: "Twice as wide and three times as high: how much more area is that?" },
    { text: "Use no zeros at all, and still squash the letter flat onto a line.", ok: (v) => sim.determinant(table(v)) === 0 && v.a * v.b * v.c * v.d !== 0, solve: { a: 1, b: 1, c: 1, d: 1 }, yes: "The determinant is 0. Different points now share one place, so nobody can say where they came from.", ask: "What if both small arrows land on the same line?" },
    { text: "Leave the area as it was, but turn the letter into its mirror image.", ok: (v) => sim.determinant(table(v)) === -1, solve: { a: 0, b: 1, c: 1, d: 0 }, yes: "The determinant is −1. A minus sign means that the picture was flipped over.", ask: "A flip gives the determinant a minus sign. What if the two arrows swap places?" },
  ],
  after: "All three are done. A move can be undone as long as the determinant is not 0.",
});

const listeners = ({ a, b, w }: Record<"a" | "b" | "w", number>): V => [0.5 * a + b, a + w * b];
const whatIsLost = makeLab({
  controls: { a: slider("Input A", 4, -4, 4), b: slider("Input B", 0, -4, 4), w: slider("Second cell's weight for B", 2, 0, 3) },
  view: (v) => {
    const reach = [-4, 0, 4].flatMap((a) => [-4, -2, 0, 2, 4].map((b) => listeners({ a, b, w: v.w })));
    return <Plane far={16} x="First listening cell" y="Second listening cell" summary={`Inputs ${v.a} and ${v.b} give responses ${place(listeners(v))}. The faint dots are the responses to many other inputs.`} dots={[...reach.map((p) => ({ at: p, tone: "faint" as const, small: true })), { at: listeners(v), tone: "other" as const }]} />;
  },
  read: (v) => ({ Inputs: place([v.a, v.b]), Responses: place(listeners(v)) }),
  missions: [
    { text: "Inputs of (4, 0) give responses of (2, 4). Find other inputs with exactly the same responses.", ok: (v) => v.w === 2 && v.a !== 4 && at(listeners(v), [2, 4]), solve: { a: 0, b: 2 }, yes: "The two cells can't tell those inputs apart.", ask: "Take away some of A. How much B makes up for it?" },
    { text: "Find inputs that are not 0, and that neither cell notices.", ok: (v) => v.w === 2 && v.a !== 0 && at(listeners(v), origin), solve: { a: 4, b: -2 }, yes: "This change is invisible to both cells. All such inputs together are called the null space.", ask: "Which B cancels A exactly, in both cells?" },
    { text: "Change the second cell's weight for B, so that nothing gets lost any more.", ok: (v) => v.w !== 2, solve: { w: 1 }, yes: "The responses now fill the whole map. Each input has its own pair of responses.", ask: "With a weight of 2, the second cell copies the first one, doubled. How could it say something new?" },
  ],
  after: "All three are done. Two cells that say the same thing count as one. How many different things they say is the rank.",
});

const stretch: sim.M = [[2, 1], [1, 2]];
const mirror: sim.M = [[-1, 0], [0, 1]];
const heading = ({ which, angle }: Record<"which" | "angle", number>) => { const v = sim.arrow(angle, 2); const w = sim.move(which ? mirror : stretch, v); return { v, w, turned: Math.abs(v[0] * w[1] - v[1] * w[0]) > 1e-6, times: sim.dot(v, w) / 4 }; };
const keepHeading = makeLab({
  controls: { which: pickOne("Table", ["A stretch", "A mirror"]), angle: slider("Direction", 0, 0, 345, 15, (v) => `${v} degrees`) },
  data: "none",
  view: (v) => { const h = heading(v); return <Plane summary={`An arrow at ${v.angle} degrees, and the arrow it is turned into. ${h.turned ? "It leaves its line." : `It stays on its line, ${show(h.times)} times as long.`}`} lines={[{ points: [sim.arrow(v.angle, 5.8), sim.arrow(v.angle + 180, 5.8)], tone: "faint", dashed: true }]} arrows={[{ from: origin, to: h.w, tone: "other", name: "after" }, { from: origin, to: h.v }]} />; },
  read: (v) => { const h = heading(v); return { "Stays on its line": h.turned ? "no" : "yes", ...(h.turned ? {} : { "Stretched by": show(h.times) }) }; },
  missions: [
    { text: "Find a direction that the stretch leaves on its own line, only longer.", ok: (v) => v.which === 0 && v.angle % 180 === 45, solve: { angle: 45 }, yes: "Three times as long, and still on its line.", ask: "Turn the arrow until \"after\" lies right on top of it. Is it longer?" },
    { text: "There is a second such line, at a right angle to the first. Find it.", ok: (v) => v.which === 0 && v.angle % 180 === 135, solve: { angle: 135 }, yes: "This one comes out the same length: stretched by 1.", ask: "What is 45 plus 90?" },
    { text: "Take the mirror. Find an arrow that stays on its line but points backwards.", ok: (v) => v.which === 1 && v.angle % 180 === 0, solve: { which: 1, angle: 0 }, yes: "Stretched by −1. It is still on its line, so it still counts.", ask: "A mirror swaps left and right. Which arrow does that turn round completely?" },
  ],
  after: "All three are done. Now imagine a table that turns everything by a quarter. Which arrow could keep its line?",
});

const STEPS = 30;
const twoNeurons = makeLab({
  controls: { self: slider("Each to itself", 0.9, 0, 1.2, 0.1), ab: slider("A to B", 0.3, -0.6, 0.6, 0.1), ba: slider("B to A", 0.3, -0.6, 0.6, 0.1) },
  view: ({ self, ab, ba }) => {
    const path = sim.activity(sim.wiring(self, ab, ba), [2, 0.5], STEPS);
    const top = 6;
    const line = (n: 0 | 1) => { const p = path.map((v, i) => [i, v[n]] as const); const out = p.findIndex(([, v]) => Math.abs(v) > top); return out < 0 ? p : p.slice(0, out); };
    return <Chart summary={`Activity of two neurons over ${STEPS} steps. The largest eigenvalue has a size of ${show(sim.eigenvalues(sim.wiring(self, ab, ba)).largest, 2)}.`} x={{ label: "Step", min: 0, max: STEPS, ticks: [0, 10, 20, 30] }} y={{ label: "Activity", min: -top, max: top, ticks: [-6, -3, 0, 3, 6] }}
      lines={[{ points: line(0) }, { points: line(1), tone: "other" }]} labels={[{ at: [3, 5.2], text: "A" }]} dots={[{ at: [1.8, 5.45] }, { at: [6.8, 5.45], tone: "other" }, ...line(0).map((p) => ({ at: p, small: true })), ...line(1).map((p) => ({ at: p, tone: "other" as const, small: true }))]} />;
  },
  read: ({ self, ab, ba }) => { const e = sim.eigenvalues(sim.wiring(self, ab, ba)); return { Eigenvalues: e.turns ? `${show(e.middle, 2)} ± ${show(e.part, 2)}i` : `${show(e.middle + e.part, 2)} and ${show(e.middle - e.part, 2)}`, "Size of the largest": show(e.largest, 2) }; },
  missions: [
    { text: "The activity explodes. Weaken the links from A to B and from B to A until it dies away.", ok: ({ self, ab, ba }) => self === 0.9 && sim.eigenvalues(sim.wiring(self, ab, ba)).largest < 0.999, solve: { ab: 0, ba: 0 }, yes: "The largest eigenvalue is now below 1, so each step leaves a little less.", ask: "Is \"Each to itself\" still at 0.9? What must happen to the largest eigenvalue?" },
    { text: "Make the two take turns: A up, then B up, then A down, and so on.", ok: ({ self, ab, ba }) => { const e = sim.eigenvalues(sim.wiring(self, ab, ba)); return e.turns && e.largest > 0.75 && e.part > 0.25; }, solve: { self: 0.8, ab: 0.5, ba: -0.5 }, yes: "One excites, the other calms. The eigenvalues now contain an i, which is the sign of turning.", ask: "Let one push up and the other push down. Does it last long enough to see?" },
    { text: "Make both settle at a steady level that isn't 0.", ok: ({ self, ab, ba }) => { const e = sim.eigenvalues(sim.wiring(self, ab, ba)); return !e.turns && Math.abs(e.middle + e.part - 1) < 1e-6 && ab * ba > 0 && ab > 0 && e.middle - e.part > -0.99; }, solve: { self: 0.8, ab: 0.2, ba: 0.2 }, yes: "The largest eigenvalue is exactly 1: nothing more, nothing less.", ask: "Both links should be above 0. Which size of eigenvalue neither grows nor shrinks?" },
  ],
  after: "All three are done. Three numbers told you the future of the pair: the eigenvalues say it before you simulate.",
});

export const labsF = {
  "one-arrow": oneArrow, "mix-arrows": mixArrows, "new-directions": newDirections, "weighted-vote": weightedVote, "move-space": moveSpace,
  "move-order": moveOrder, "undo-move": undo, "what-is-lost": whatIsLost, "keep-heading": keepHeading, "two-neurons": twoNeurons,
};
