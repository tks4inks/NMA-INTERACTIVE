import { Chart } from "../../components/Chart";
import { Heat } from "../../components/Heat";
import { makeLab, pickOne, slider } from "../make";
import { bins } from "./c01.sim";
import * as sim from "./c09.sim";

const show = (n: number, places = 0) => String(Number(n.toFixed(places))).replace(/^-/, "−").replace(/^−0$/, "0");
const plain = { label: "", min: -12, max: 12, ticks: [] };

const bestShadow = makeLab({
  controls: { round: slider("Turn it round", 0, -90, 90, 5, (v) => `${show(v)}°`), tip: slider("Tip it over", 0, -90, 90, 5, (v) => `${show(v)}°`) },
  view: ({ round, tip }) => <Chart square summary={`The flat shadow of a cloud of 120 points. It keeps ${show(sim.kept(round, tip))} percent of the variation.`} x={{ ...plain, label: "The shadow on the wall" }} y={plain} dots={sim.shadow(round, tip).map((p) => ({ at: p.at, tone: p.group ? "main" : "other", small: true }))} />,
  read: ({ round, tip }) => ({ "Variation kept": `${show(sim.kept(round, tip))}%` }),
  missions: [
    { text: "This cloud has three dimensions, and your screen has two. Turn it until the shadow keeps less than 30%.", ok: ({ round, tip }) => sim.kept(round, tip) < 30, solve: { round: -55 }, yes: "You are looking at the pancake edge on, along its long side. Nearly everything is hidden behind something else.", ask: "Watch the number while you turn. When does the shadow get narrow?" },
    { text: "Now find the most revealing side: 97% or more.", ok: ({ round, tip }) => sim.kept(round, tip) >= 97, solve: { round: 35, tip: -35 }, yes: "Three numbers for each point became two, and hardly anything got lost. The cloud was nearly flat all along.", ask: "Turn it round first until the number is as high as it gets. Then tip it. Does it still climb?" },
    { text: "From here, spoil it: find a side on which the two colours lie on top of each other, though the shadow keeps 60% or more.", ok: ({ round, tip }) => { const s = sim.shadow(round, tip); const mid = (g: number) => [0, 1].map((k) => s.filter((p) => p.group === g).reduce((t, p) => t + p.at[k]!, 0) / 60); const [a, b] = [mid(0), mid(1)]; return sim.kept(round, tip) >= 60 && Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!) < 1.8; }, solve: { round: 25, tip: 60 }, yes: "A lot of variation, and the groups are gone. How much you keep is one question. What you keep is another.", ask: "Tip it the other way. What happens to the gap between the colours?" },
  ],
  after: "All three are done. What would you want to know about a shadow, before you trust it?",
});

const turnTheAxis = makeLab({
  controls: { angle: slider("Angle of your axis", 90, 0, 175, 5, (v) => `${v}°`), which: pickOne("Data", ["Two neurons", "Two neurons, two choices"]) },
  view: ({ angle, which }) => {
    const a = (angle * Math.PI) / 180;
    const values = sim.along(which, angle).map((p) => p.v);
    return <><Chart square summary={`Activity of two neurons, and an axis at ${angle} degrees. Along it lies ${show(sim.varianceAlong(which, angle))} percent of the spread.`} x={{ label: "Neuron A", min: -8, max: 8, ticks: [-8, 0, 8] }} y={{ label: "Neuron B", min: -8, max: 8, ticks: [-8, 0, 8] }} lines={[{ points: [[-8 * Math.cos(a), -8 * Math.sin(a)], [8 * Math.cos(a), 8 * Math.sin(a)]] }]} dots={sim.pairs[which]!.map((p) => ({ at: p.at, tone: which && p.group ? "main" : "other", small: true }))} />
      <Chart tall={150} summary="A histogram of where the points land on your axis." x={{ label: "Place on your axis", min: -8, max: 8, ticks: [-8, 0, 8] }} y={{ label: "Points", min: 0, max: 40, ticks: [0, 40] }} bars={bins(values.map((v) => v + 8), 1, 16).map((high, i) => ({ from: i - 8, to: i - 7, high }))} /></>;
  },
  read: ({ angle, which }) => ({ "Spread along your axis": `${show(sim.varianceAlong(which, angle))}%`, ...(which ? { "Gap between left and right": `${show(sim.groupsApart(1, angle), 1)} spreads` } : {}) }),
  missions: [
    { text: "Both neurons rise and fall together. Turn the axis so that it catches 90% of the spread or more.", ok: ({ angle, which }) => !which && sim.varianceAlong(0, angle) >= 90, solve: { angle: 35 }, yes: "One number now says nearly as much as two did. The data itself told you the angle.", ask: "Lay the axis along the cloud. Which way does it stretch?" },
    { text: "Now turn it to the direction with the least spread.", ok: ({ angle, which }) => !which && angle === 125, solve: { angle: 125 }, yes: "Exactly 90 degrees from the best one. The two directions of a cloud always stand at a right angle.", ask: "What is across, if 35 degrees is along?" },
    { text: "New data: the colours are left and right choices. Turn the axis to the direction that tells the two apart best.", ok: ({ angle, which }) => which === 1 && sim.groupsApart(1, angle) >= 3.3, solve: { which: 1, angle: 120 }, yes: "The choice lies in the direction with little spread. The greatest spread was about something else.", ask: "Did you switch the data? Which way do the two colours lie side by side?" },
  ],
  after: "All three are done. Which direction would PCA have chosen for the second data set?",
});

const rowsOf = (p: readonly number[]) => Array.from({ length: sim.SIDE }, (_, y) => p.slice(y * sim.SIDE, (y + 1) * sim.SIDE));
const rebuildDigit = makeLab({
  controls: { count: slider("Pieces used", 0, 0, sim.PARTS, 1), which: slider("Which picture", 2, 0, 7, 1) },
  view: ({ count, which }) => <div className="side-by-side"><Heat summary={`The original picture: a handwritten ${sim.names[which]}.`} rows={rowsOf(sim.digits[which + 8]!)} tall={150} /><Heat summary={`The picture rebuilt from ${count} pieces.`} rows={rowsOf(sim.rebuild(which + 8, count))} tall={150} /></div>,
  read: ({ count }) => ({ "Numbers stored for this picture": `${count} instead of 144`, "Variation kept, over all pictures": `${show(sim.explained(count))}%` }),
  missions: [
    { text: "Left is the original, with 144 squares. Right is a copy made from 0 pieces: the average of all pictures. Use the fewest pieces that keep half of the variation.", ok: ({ count }) => sim.explained(count) >= 50 && sim.explained(count - 1) < 50, solve: { count: 6 }, yes: "Six numbers instead of 144. You can nearly guess the digit, and it's still a ghost.", ask: "Is there a smaller number of pieces that also reaches 50%?" },
    { text: "Now keep 90% of the variation, with as few pieces as you can.", ok: ({ count }) => sim.explained(count) >= 90 && sim.explained(count - 1) < 90, solve: { count: 29 }, yes: "About 30 numbers. The other 115 hardly matter, because neighbouring squares mostly say the same.", ask: "Did you overshoot? Go back one by one until it falls below 90." },
    { text: "Look at another digit with 10 pieces only.", ok: ({ count, which }) => count === 10 && which !== 2, solve: { count: 10, which: 5 }, yes: "Some digits come back sooner than others. A few pieces keep what most pictures share, and lose what is special about one.", ask: "Have you changed both sliders?" },
  ],
  after: "All three are done. When would the lost details be exactly what you need?",
});

const reaches = [2, 5, 10, 20, 30];
const maps = new Map<string, ReturnType<typeof sim.pretty>>();
const mapOf = (which: number, step: number) => { const key = `${which} ${step}`; if (!maps.has(key)) maps.set(key, sim.pretty(which, reaches[step]!)); return maps.get(key)!; };
const prettyMap = makeLab({
  controls: { kind: pickOne("Map", ["PCA", "t-SNE"]), reach: slider("Neighbours each point cares about", 3, 0, 4, 1, (v) => String(reaches[v])), which: pickOne("Data", ["Three groups", "Mystery data"]) },
  view: ({ kind, reach, which }) => <Chart square summary={kind ? "A t-SNE map of 90 points." : "A PCA map of 90 points."} x={{ label: kind ? "t-SNE map" : "PCA map", min: -1.1, max: 1.1, ticks: [] }} y={{ label: "", min: -1.1, max: 1.1, ticks: [] }} dots={(kind ? mapOf(which, reach) : sim.flatView(which)).map((p) => ({ at: p.at, tone: (["main", "other", "faint"] as const)[p.group]!, small: true }))} />,
  read: ({ kind, reach, which }): Record<string, string> => { if (which) return { "Real groups in this data": "find out" }; const map = kind ? mapOf(0, reach) : sim.flatView(0); return { "On the map, C is": `${show(sim.gapOn(map, 0, 2) / sim.gapOn(map, 0, 1), 1)} times as far from A as B is`, "In the real data": "5 times as far" }; },
  missions: [
    { text: "Ninety points with ten numbers each, in three groups. Switch to the t-SNE map, with 20 neighbours.", ok: ({ kind, reach, which }) => kind === 1 && reach === 3 && !which, solve: { kind: 1 }, yes: "Three tidy islands, much prettier. But compare the two numbers below: the far group no longer looks far.", ask: "Did you leave the number of neighbours at 20?" },
    { text: "Same data, same method. Break the islands into crumbs.", ok: ({ kind, reach, which }) => kind === 1 && reach === 0 && !which, solve: { reach: 0 }, yes: "With only 2 neighbours to care about, each group falls to pieces. Nothing about the data has changed.", ask: "What if each point cares about very few others?" },
    { text: "Look at the mystery data with 2 neighbours. How many groups do you see? Then compare it with PCA.", ok: ({ kind, which }) => !kind && which === 1, solve: { which: 1, kind: 0 }, yes: "There are none. It is one round cloud of pure noise. The clumps on the t-SNE map were made by the map.", ask: "Have you seen the t-SNE map of the mystery data? Then switch to PCA." },
  ],
  after: "All three are done. Somebody shows you a map with five beautiful islands. What do you ask?",
});

export const labsC09 = { "best-shadow": bestShadow, "turn-the-axis": turnTheAxis, "rebuild-digit": rebuildDigit, "pretty-map": prettyMap };
