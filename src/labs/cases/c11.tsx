import { Chart } from "../../components/Chart";
import { Heat } from "../../components/Heat";
import { makeLab, pickOne, slider } from "../make";
import * as sim from "./c11.sim";

const show = (n: number, places = 1) => String(Number(n.toFixed(places))).replace(/^-/, "−").replace(/^−0$/, "0");

/** The picture, with the nine squares under the stencil marked. */
const Under = ({ picture, x, y }: { picture: number[][]; x: number; y: number }) => (
  <figure className="plot chart">
    <svg viewBox="0 0 168 168" role="img" aria-label={`A house made of squares. The stencil lies on column ${x + 1}, row ${y + 1}.`} style={{ maxWidth: "200px", margin: "0 auto" }}>
      {picture.map((row, j) => row.map((v, i) => v > 0 && <rect key={`${i} ${j}`} className="fill main" x={4 + i * 10} y={4 + j * 10} width="10.3" height="10.3" style={{ opacity: v * 0.7 }} />))}
      <rect className="axis" x="4" y="4" width="160" height="160" fill="none" />
      <rect className="line other" x={4 + (x - 1) * 10} y={4 + (y - 1) * 10} width="30" height="30" fill="none" />
    </svg>
  </figure>
);
const oneStencil = makeLab({
  controls: { stencil: pickOne("Stencil", ["Upright edges", "Flat edges"]), across: slider("Across", 12, 1, 14), down: slider("Down", 3, 1, 14), picture: pickOne("Picture", ["House", "House, moved"]) },
  view: ({ stencil, across, down, picture }, solved) => { const p = sim.house(picture === 1); return <div className="side-by-side"><Under picture={p} x={across} y={down} />{solved > 0 && <Heat summary={`The stencil's answer at every place. ${stencil ? "Flat" : "Upright"} edges are dark.`} rows={sim.sweep(p, stencil).map((r) => r.map((v) => v / 2.7))} />}</div>; },
  read: ({ stencil, across, down, picture }, solved) => ({ "Answer at this place": show(sim.press(sim.house(picture === 1), stencil, across, down)), ...(solved ? { "Weights in the stencil": 9 } : {}) }),
  data: "none",
  missions: [
    { text: "The stencil counts the dark squares under its right column, minus those under its left one. Find a place where it answers 2.5 or more.", ok: (v) => sim.press(sim.house(v.picture === 1), v.stencil, v.across, v.down) >= 2.5, solve: { across: 3, down: 9 }, yes: "Empty on the left, full on the right: an upright edge. Inside the wall, the answer is 0.", ask: "Where is it empty on the left, and dark on the right?" },
    { text: "The new picture shows the answer at every place at once. Which stencil finds the flat edges?", ok: ({ stencil }) => stencil === 1, solve: { stencil: 1 }, yes: "The same picture, with other weights. Now flat edges light up, and the walls vanish.", ask: "Which stencil compares above with below?" },
    { text: "Move the house. What happens to the map of answers?", ok: ({ picture }) => picture === 1, solve: { picture: 1 }, yes: "The answers moved along with it. Nobody had to learn the house again at its new place.", ask: "Which button moves the house?" },
  ],
  after: "All three are done. Nine weights searched 196 places. How many weights would a unit need that looks at every square?",
});

const favouriteAngle = makeLab({
  controls: { who: pickOne("Listen to", sim.voices.map((v) => v.name)), angle: slider("Angle of the stripes", 0, 0, 17, 1, (v) => `${show(sim.angles[v]!)}°`) },
  view: ({ who, angle }, solved) => <><Heat tall={130} summary={`Stripes, tilted by ${show(sim.angles[angle]!)} degrees.`} rows={sim.stripes(sim.angles[angle]!).map((r) => r.map((v) => v * 0.9))} />
    <Chart tall={210} summary={`${sim.voices[who]!.name} answers ${show(sim.voices[who]!.curve[angle]!, 2)} to these stripes.`} x={{ label: "Angle (degrees)", min: -90, max: 90, ticks: [-90, 0, 90] }} y={{ label: "Response", min: 0, max: 1.1, ticks: [0, 0.5, 1] }} lines={solved > 1 ? [{ points: sim.voices[who]!.curve.map((v, i) => [sim.angles[i]!, v] as const) }] : []} dots={[{ at: [sim.angles[angle]!, sim.voices[who]!.curve[angle]!] }]} /></>,
  read: ({ who, angle }) => ({ Response: show(sim.voices[who]!.curve[angle]!, 2) }),
  missions: [
    { text: "Unit 1 belongs to a trained network. Find the angle that it likes best.", ok: ({ who, angle }) => who === 0 && sim.voices[0]!.curve[angle] === 1, solve: { angle: 5 }, yes: "Its favourite is −40 degrees. Its stencil has stripes with that very tilt.", ask: "Turn the stripes slowly. Where does the dot climb highest?" },
    { text: "Neuron 1 belongs to a mouse. What is its favourite?", ok: ({ who, angle }) => who === 2 && sim.voices[2]!.curve[angle] === 1, solve: { who: 2, angle: 12 }, yes: "30 degrees. A cell in the brain and a unit in a computer can both have a favourite angle.", ask: "Did you switch to neuron 1? Then turn the stripes again." },
    { text: "Now you can see whole curves. One of the four doesn't care about the angle. Which one?", ok: ({ who }) => who === 1, solve: { who: 1 }, yes: "Its curve is flat. It likes a bright spot on dark ground, and a spot has no direction.", ask: "Whose line hardly goes up or down?" },
  ],
  after: "All three are done. They answer alike. Does that mean that they were made alike?",
});

const mouse = sim.grid(sim.mouse);
const compareGrids = makeLab({
  controls: { system: pickOne("Compare the mouse with", sim.systems.map((s) => s.name)), order: pickOne("Order of the pictures", ["As shown", "Shuffled for the machine"]) },
  view: ({ system, order }) => { const rows = sim.systems[system]!.rows; const g = sim.grid(order ? sim.shuffled(rows) : rows); return <div className="side-by-side">
    <div><p>The mouse</p><Heat summary="How different any two of 13 pictures look to the mouse. Neighbours are alike, and far angles differ." rows={mouse.map((r) => r.map((v) => Math.max(0, v / 1.6)))} /></div>
    <div><p>{sim.systems[system]!.name}</p><Heat summary={`The same grid for the ${sim.systems[system]!.name.toLowerCase()}. It matches the mouse's grid with ${show(sim.compare(mouse, g), 2)}.`} rows={g.map((r) => r.map((v) => Math.max(0, v / (system === 1 ? 1.6 : 2))))} /></div></div>; },
  read: ({ system, order }) => { const rows = sim.systems[system]!.rows; return { "Match of the two grids": show(sim.compare(mouse, sim.grid(order ? sim.shuffled(rows) : rows)), 2) }; },
  missions: [
    { text: "Each square compares two of 13 tilted pictures. Dark means that they look very different. Find the part of the machine that matches the mouse best.", ok: ({ system, order }) => system === 1 && !order, solve: { system: 1 }, yes: "The first layer matches with 0.92. For both, near angles look alike, and far ones don't.", ask: "Try all three. Which one gives the highest match?" },
    { text: "Find the part that knows only two kinds of picture: tilted left, and tilted right.", ok: ({ system, order }) => system === 2 && !order, solve: { system: 2 }, yes: "Four blocks. Within a side, everything looks the same. That was its job: it was trained to say left or right.", ask: "Which grid falls into large blocks?" },
    { text: "Go back to the first layer, and shuffle its pictures. How high is the match now?", ok: ({ system, order }) => system === 1 && order === 1, solve: { system: 1, order: 1 }, yes: "The match is gone. So a high match doesn't come about by accident.", ask: "Did you choose the first layer, and then the other order?" },
  ],
  after: "All three are done. The network never saw a neuron. So what does the match mean, and what doesn't it?",
});

/** The way between two angles, straight across the numbers or round the circle. */
const gap = (a: number, b: number, round: number) => { const d = Math.abs(a - b); return round ? Math.min(d, 360 - d) : d; };
const roundTheClock = makeLab({
  controls: { truth: slider("True direction", 90, 0, 355, 5, (v) => `${v}°`), guess: slider("The decoder's guess", 120, 0, 355, 5, (v) => `${v}°`), round: pickOne("Measure the miss", ["Along the numbers", "Round the circle"]) },
  view: ({ truth, guess, round }) => { const tip = (d: number) => [Math.sin((d * Math.PI) / 180), Math.cos((d * Math.PI) / 180)] as const; return <Chart square summary={`Two arrows, one for the truth at ${truth} degrees and one for the guess at ${guess} degrees. 0 points up.`} x={{ label: "Drifting stripes, seen as a compass", min: -1.4, max: 1.4, ticks: [] }} y={{ label: "0° is up", min: -1.2, max: 1.2, ticks: [] }}
    arrows={[{ from: [0, 0], to: tip(truth), name: "truth" }, { from: [0, 0], to: tip(guess), tone: "other", name: "guess" }]} lines={[{ points: Array.from({ length: 73 }, (_, i) => tip(i * 5)), tone: "faint" }, ...(round ? [{ points: arc(truth, guess).map((d) => tip(d).map((v) => 0.5 * v) as [number, number]) }] : [])]} />; },
  read: ({ truth, guess, round }) => ({ "Size of the miss": `${gap(truth, guess, round)}°`, "Squared error": gap(truth, guess, round) ** 2 }),
  data: "none",
  missions: [
    { text: "Find a truth and a guess whose arrows nearly touch, and whose miss is still 340 degrees or more.", ok: ({ truth, guess, round }) => !round && gap(truth, guess, 0) >= 340 && gap(truth, guess, 1) <= 20, solve: { truth: 355, guess: 5 }, yes: "355 and 5 are neighbours on the compass. Along the numbers, they are at opposite ends.", ask: "Where does the scale jump back to 0?" },
    { text: "Leave both arrows, and measure round the circle.", ok: ({ truth, guess, round }) => round === 1 && gap(truth, guess, 0) >= 340, solve: { round: 1 }, yes: "10 degrees. The squared error went from over 120,000 down to 100. The decoder was fine, and the ruler wasn't.", ask: "Which button changes the ruler, and not the arrows?" },
    { text: "Now find the worst guess that there is, round the circle.", ok: ({ truth, guess, round }) => round === 1 && gap(truth, guess, 1) === 180, solve: { truth: 270, guess: 90 }, yes: "180 degrees, exactly the other way. On a circle, no miss can be larger.", ask: "Which arrow is as far away from the first one as possible?" },
  ],
  after: "All three are done. Which other things go round in a circle, so that a plain ruler fails?",
});
/** The short way round from a to b, in steps of 5 degrees. */
function arc(a: number, b: number) {
  const way = ((b - a + 540) % 360) - 180;
  return Array.from({ length: Math.abs(way) / 5 + 1 }, (_, i) => a + Math.sign(way) * i * 5);
}

export const labsC11 = { "round-the-clock": roundTheClock, "one-stencil": oneStencil, "favourite-angle": favouriteAngle, "compare-grids": compareGrids };
