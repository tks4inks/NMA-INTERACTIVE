import { Chart, curve } from "../../components/Chart";
import { fitCurve } from "../g/sim";
import { makeLab, pickOne, slider } from "../make";
import { bins } from "./c01.sim";
import * as sim from "./c02.sim";

const show = (n: number, places = 1) => String(Number(n.toFixed(places))).replace(/^-0$/, "0");
const bright = { label: "Brightness", min: 0, max: 10 };
const best = sim.bestLine(sim.spikes);
const bestWild = sim.bestLine(sim.wild);
const least = sim.squared(sim.spikes, best.slope, best.start);
const leastWild = sim.squared(sim.wild, bestWild.slope, bestWild.start);

const squareMisses = makeLab({
  controls: { slope: slider("Slope", 0, -1, 3, 0.1), start: slider("Start height", 10, 0, 20, 0.5), data: pickOne("Data", ["All points as measured", "Last point ruined"]) },
  view: ({ slope, start, data }) => {
    const points = data ? sim.wild : sim.spikes;
    return <Chart summary={`Nine points and your line, which starts at ${start} and climbs by ${slope} for each step of brightness. The average squared miss is ${show(sim.squared(points, slope, start))}.`} x={bright} y={{ label: "Spikes", min: 0, max: 24, ticks: [0, 12, 24] }}
      bars={points.map(([x, y]) => { const guess = start + slope * x; const wide = (Math.abs(y - guess) * 10 * 0.52) / 24; return { from: x, to: Math.min(10, x + wide), high: Math.max(y, guess), low: Math.min(y, guess), tone: "faint" as const }; })}
      lines={[{ points: [[0, start], [10, start + 10 * slope]], tone: "main" }]} dots={points.map((at) => ({ at, tone: "other" }))} />;
  },
  read: ({ slope, start, data }) => { const p = data ? sim.wild : sim.spikes; return { "Average miss": show(sim.mean(sim.misses(p, slope, start))), "Average squared miss": show(sim.squared(p, slope, start)) }; },
  missions: [
    { text: "Your line is flat. Shift it so that the average miss is 0, give or take 0.3. Keep it flat.", ok: ({ slope, start, data }) => !data && slope === 0 && Math.abs(sim.mean(sim.misses(sim.spikes, 0, start))) <= 0.3, solve: { start: 12.5 }, yes: "The misses cancel out: too high here, too low there. The average miss is 0, and the line is still a bad one.", ask: "Are more points above your line, or below it?" },
    { text: "Now bring the average squared miss below 3.6.", ok: ({ slope, start, data }) => !data && sim.squared(sim.spikes, slope, start) < 3.6, solve: { slope: 1.9, start: 3 }, yes: "Squares can't cancel out. The smallest total square means the best line, and the least possible here is 3.3.", ask: "The cell fires more in bright light. Which way should the line tilt?" },
    { text: "The last point was ruined by a loose wire. Find the line with the smallest squares now: below 25.", ok: ({ slope, start, data }) => data === 1 && sim.squared(sim.wild, slope, start) < 25, solve: { data: 1, slope: 0.6, start: 7.5 }, yes: "One bad point pulled the whole line down. A miss of 18 counts 324 times as much as a miss of 1.", ask: "One square is huge. How could the line make it smaller, at a small cost to the others?" },
  ],
  after: `All three are done. The least possible was ${show(least)} with good data, and ${show(leastWild)} with one bad point.`,
});

const bellOnMisses = makeLab({
  controls: { slope: slider("Slope", 0.8, 0, 3, 0.1), start: slider("Start height", 3, 0, 12, 0.5), width: slider("Width of the bell", 1, 0.5, 6, 0.1) },
  view: ({ slope, start, width }) => {
    const band = (k: number) => [[0, start + k], [10, start + 10 * slope + k]] as const;
    return <Chart summary={`Nine points and a line. The shaded band of one bell width, ${width}, holds ${sim.misses(sim.spikes, slope, start).filter((m) => Math.abs(m) <= width).length} of them.`} x={bright} y={{ label: "Spikes", min: 0, max: 24, ticks: [0, 12, 24] }}
      lines={[{ points: band(0) }, { points: band(width), tone: "faint", dashed: true }, { points: band(-width), tone: "faint", dashed: true }, { points: band(2 * width), tone: "faint" }, { points: band(-2 * width), tone: "faint" }]} dots={sim.spikes.map((at) => ({ at, tone: "other" }))} />;
  },
  read: ({ slope, start, width }) => ({ "Log-likelihood": show(sim.logLikelihood(sim.spikes, slope, start, width)), "Average squared miss": show(sim.squared(sim.spikes, slope, start)) }),
  missions: [
    { text: "Keep the width at 1 and the start at 3. Find the slope that makes the data most likely.", ok: ({ slope, start, width }) => width === 1 && start === 3 && Math.abs(slope - 1.9) < 0.06, solve: { slope: 1.9 }, yes: "It is the same slope that makes the squares smallest. For a bell curve, the two recipes agree.", ask: "The log-likelihood is below 0. Does it still climb when you raise the slope?" },
    { text: "The points miss the line by more than the bell expects. Find the most likely width.", ok: ({ slope, start, width }) => start === 3 && Math.abs(slope - 1.9) < 0.06 && Math.abs(width - Math.sqrt(sim.squared(sim.spikes, 1.9, 3))) < 0.11, solve: { width: 1.8 }, yes: "Too narrow, and the misses look impossible. Too wide, and nothing looks likely. In between lies the noise of this cell.", ask: "Try a wider bell. When does the number stop climbing?" },
    { text: "A rival says that brightness does nothing: slope 0. Give that story its best start height and width.", ok: ({ slope, start, width }) => slope === 0 && sim.logLikelihood(sim.spikes, 0, start, width) > -27.55, solve: { slope: 0, start: 12, width: 5 }, yes: "Even at its best, the rival story makes this data far less likely. Now you can compare stories, not only lines.", ask: "A flat line should run through the middle of the points. How wide must the bell be to reach them all?" },
  ],
  after: "All three are done. How much better is the first story than the rival's?",
});

const slopes = [sim.small, sim.large].map(sim.redrawnSlopes);
const drawAgain = makeLab({
  controls: { size: pickOne("Data", ["15 points", "90 points"]), times: slider("Redraws", 0, 0, 1000, 10), low: slider("Lower mark", 0, 0, 2.5, 0.05), high: slider("Upper mark", 2.5, 0, 2.5, 0.05) },
  view: ({ size, times, low, high }) => {
    const data = size ? sim.large : sim.small;
    const some = slopes[size]!.slice(0, times);
    return <><Chart tall={190} summary={`${data.length} points, and the best lines of the last ${Math.min(20, times)} redraws.`} x={bright} y={{ label: "Spikes", min: -4, max: 20, ticks: [0, 10, 20] }} dots={data.map((at) => ({ at, tone: "other", small: true }))}
      lines={Array.from({ length: Math.min(20, times) }, (_, i) => { const l = sim.bestLine(sim.redraw(data, 500 + times - 1 - i)); return { points: [[0, l.start], [10, l.start + 10 * l.slope]] as const, tone: "faint" as const }; })} />
      <Chart tall={190} summary={`A histogram of ${times} slopes. ${times ? show(some.filter((s) => s >= low && s <= high).length / times * 100) : 0} percent lie between your marks.`} x={{ label: "Slope of the best line", min: 0, max: 2.5, ticks: [0, 0.5, 1, 1.5, 2, 2.5] }} y={{ label: "Redraws", min: 0, max: size ? 300 : 120 }} bars={bins(some, 0.05, 50).map((high, i) => ({ from: i * 0.05, to: (i + 1) * 0.05, high }))} marks={[{ x: low }, { x: high }]} /></>;
  },
  read: ({ size, times, low, high }) => { const v = slopes[size]!.slice(0, times); return { "Between your marks": times ? `${show((100 * v.filter((s) => s >= low && s <= high).length) / times)}%` : "no redraws yet", "Your range": `${low} to ${high}` }; },
  missions: [
    { text: "Draw the data again 1000 times, and look at how the slope varies.", ok: ({ times, size }) => !size && times === 1000, solve: { times: 1000 }, yes: "Each redraw picks 15 points from the 15 you have, and some come twice. The slope wobbles from about 0.6 to 1.8.", ask: "How many redraws have you done so far?" },
    { text: "Move the two marks to hold the middle 95%: at most 3% outside on each side.", ok: ({ size, times, low, high }) => { const v = slopes[0]!; const out = (f: (s: number) => boolean) => v.filter(f).length / 10; return !size && times === 1000 && [out((s) => s < low), out((s) => s > high)].every((p) => p >= 2 && p <= 3); }, solve: { low: 0.65, high: 1.75 }, yes: "This is a 95% confidence interval, made from nothing but your own data and a lot of redrawing.", ask: "Each side should lose 2 to 3% of the slopes. Is one of your marks still too far out?" },
    { text: "Record 90 points instead. Find the new middle 95%.", ok: ({ size, times, low, high }) => { const v = slopes[1]!; const out = (f: (s: number) => boolean) => v.filter(f).length / 10; return size === 1 && times === 1000 && [out((s) => s < low), out((s) => s > high)].every((p) => p <= 5) && high - low <= 0.4; }, solve: { size: 1, low: 1.05, high: 1.4 }, yes: "The range shrank to about a third. Six times as much data makes you far surer, but not six times as sure.", ask: "The slopes huddle together now. Can your marks come closer?" },
  ],
  after: "All three are done. Is a slope of 0 inside either range? What does that tell you?",
});

const trades = Array.from({ length: 10 }, (_, o) => sim.tradeOff(o));
const tenRecordings = makeLab({
  controls: { order: slider("Flexibility", 9, 0, 9) },
  view: ({ order }) => { const { curves, average } = trades[order]!; return <Chart summary={`Ten recordings of one cell, each with its own best curve of flexibility ${order}. The true rule is dashed.`} x={bright} y={{ label: "Spikes a second", min: -5, max: 50, ticks: [0, 25, 50] }} lines={[...curves.map((f) => ({ points: curve((x) => Math.max(-5, Math.min(50, f(x))), 0, 10, 60), tone: "faint" as const })), { points: curve(average, 0, 10, 60), tone: "main" }, { points: curve(sim.truth, 0, 10, 60), tone: "other", dashed: true }]} />; },
  read: ({ order }) => { const { off, wobble } = trades[order]!; return { "Off on average": show(off), "Wobble between recordings": show(wobble), "Together": show(off + wobble) }; },
  missions: [
    { text: "Make all ten recordings agree with each other as much as they can.", ok: ({ order }) => order === 0, solve: { order: 0 }, yes: "They all agree, and they are all mistaken. A flat line can't bend, whatever the data says.", ask: "What makes the grey curves differ from one recording to the next?" },
    { text: "Now find the least flexible curve that is right on average: below 1.", ok: ({ order }) => order === 3, solve: { order: 3 }, yes: "Three bends are enough to follow the rule. From here on, more flexibility mostly adds wobble.", ask: "Go up one step at a time. When does the solid line first lie on the dashed one?" },
    { text: "Find the best balance: the smallest total of the two.", ok: ({ order }) => order === 4, solve: { order: 4 }, yes: "Close to 3, and far from 9. Too stiff is off, and too flexible wobbles.", ask: "Which of the ten settings has the lowest last number?" },
  ],
  after: "All three are done. In a real lab, you don't have the dashed line. What could you do instead?",
});

const takeTurns = makeLab({
  controls: { order: slider("Flexibility", 0, 0, 9), slice: slider("Hidden slice", 1, 1, 5), all: pickOne("Score", ["This slice only", "Average of all five"]) },
  view: ({ order, slice }) => { const { hidden, seen } = sim.sliceOf(slice); const f = fitCurve(seen, order); return <Chart summary={`A curve of flexibility ${order}, fitted to four slices. The five points of slice ${slice} are hidden from it and marked.`} x={bright} y={{ label: "Spikes a second", min: -5, max: 50, ticks: [0, 25, 50] }} lines={[{ points: curve((x) => Math.max(-5, Math.min(50, f(x))), 0, 10) }]} dots={[...seen.map((at) => ({ at, tone: "faint" as const, small: true })), ...hidden.map((at) => ({ at, tone: "other" as const }))]} />; },
  read: ({ order, slice, all }) => (all ? { "Error, average of five turns": show(sim.allSlices(order)) } : { [`Error on slice ${slice}`]: show(sim.sliceError(order, slice)) }),
  missions: [
    { text: "Hide slice 1. Which flexibility has the lowest error there?", ok: ({ order, slice, all }) => slice === 1 && !all && order === 1, solve: { order: 1 }, yes: "A straight line wins, says slice 1. Would you bet on it?", ask: "Try the settings from 0 upwards. Where is the lowest error for this slice?" },
    { text: "Now hide slice 4. Which flexibility wins there?", ok: ({ order, slice, all }) => slice === 4 && !all && order === 4, solve: { slice: 4, order: 4 }, yes: "Now it is 4. Same cell, same day, another slice, another winner.", ask: "Did you go through all the settings again for the new slice?" },
    { text: "Let all five slices take a turn. Find the winner on average.", ok: ({ order, all }) => all === 1 && order === 3, solve: { all: 1, order: 3 }, yes: "3, and that is close to the truth. Every point was a test point once, and none was tested on a curve that had seen it.", ask: "Switch the score to the average. Which setting is lowest?" },
  ],
  after: "All three are done. Which slice was the unlucky one?",
});

export const labsC02 = { "square-misses": squareMisses, "bell-on-misses": bellOnMisses, "draw-again": drawAgain, "ten-recordings": tenRecordings, "take-turns": takeTurns };
