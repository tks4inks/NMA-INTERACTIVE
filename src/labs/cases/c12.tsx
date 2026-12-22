import { Chart, curve } from "../../components/Chart";
import { makeLab, pickOne, slider } from "../make";
import * as sim from "./c12.sim";

const show = (n: number, places = 1) => String(Number(n.toFixed(places))).replace(/^-/, "−").replace(/^−0$/, "0");
const percent = (n: number) => `${show(100 * n, 0)}%`;

/** A hundred squares, one for each imagined day. The days that don't fit what you saw are only outlines. */
function Days({ left, seen }: { left: number; seen: number }) {
  const days = sim.days(left);
  const fits = sim.kept(left, seen);
  const block = (fishLeft: boolean, x0: number) => days.filter((d) => d.fishLeft === fishLeft).map((d, i) => {
    const [x, y] = [x0 + (i % 10) * 19, 34 + Math.floor(i / 10) * 19];
    const lit = !seen || d.caught === (seen === 1);
    return <rect key={`${x0} ${i}`} className={lit ? `fill ${fishLeft ? "main" : "other"}` : "axis"} x={x} y={y} width="15" height="15" rx="3" fill={lit ? undefined : "none"} style={{ opacity: lit ? 1 : 0.45 }} />;
  });
  const n = (side: boolean) => fits.filter((d) => d.fishLeft === side).length;
  return (
    <figure className="plot chart">
      <svg viewBox="0 0 420 228" role="img" aria-label={`Of 100 imagined days, ${n(true)} with fish on the left and ${n(false)} with fish on the right fit what you saw.`}>
        <text x="10" y="22" style={{ fontSize: "18px" }}>Fish left: {n(true)}</text><text x="222" y="22" style={{ fontSize: "18px" }}>Fish right: {n(false)}</text>
        {block(true, 10)}{block(false, 222)}
      </svg>
    </figure>
  );
}
const imaginedDays = makeLab({
  controls: { left: slider("Days with fish on the left, out of 100", 50, 10, 90, 10), seen: pickOne("What your friend on the left does", ["Hasn't started", "Gets a bite", "Gets no bite"]) },
  view: ({ left, seen }) => <Days left={left} seen={seen} />,
  read: ({ left, seen }) => ({ "Days that fit": sim.kept(left, seen).length, "Belief in \"left\"": percent(sim.belief(left, seen)) }),
  data: "none",
  missions: [
    { text: "You know nothing about this lake: 50 days each. Your friend fishes on the left, and gets a bite. How sure of \"left\" are you now?", ok: ({ left, seen }) => left === 50 && seen === 1, solve: { seen: 1 }, yes: "45 days fit, and on 35 of them the fish were on the left. 35 of 45 is 78%.", ask: "Which button shows only the days with a bite?" },
    { text: "Now for a lake where the fish are nearly always on the right. Find a start at which even a bite on the left can't push you above 50%.", ok: ({ left, seen }) => seen === 1 && sim.belief(left, seen) < 0.5, solve: { left: 20 }, yes: "The bite did raise your belief, from 20% to 47%. But you had good reason to doubt it.", ask: "Lower the number of days with fish on the left. When does your belief drop below 50%?" },
    { text: "Your friend gets no bite. How strongly must you have believed in \"left\", to stay above 50% now?", ok: ({ left, seen }) => seen === 2 && sim.belief(left, seen) > 0.5, solve: { left: 80, seen: 2 }, yes: "From 80% down to 60%. No news is news, too: on the fish's side, a bite was likely.", ask: "Did you choose \"no bite\"? Then raise the first number." },
  ],
  after: "All three are done. The same bite led to three beliefs. What made the difference?",
});

const twoSources = makeLab({
  controls: { read: slider("The collar's reading", 6, -8, 8, 0.5), wide: slider("How vague your expectation is", 2, 0.5, 4, 0.5), noisy: slider("How noisy the collar is", 2, 0.5, 4, 0.5) },
  view: ({ read, wide, noisy }) => { const b = sim.blend(read, wide, noisy); return <Chart summary={`Three bell curves: your expectation around 0, the reading at ${show(read)}, and the blend at ${show(b.middle)}, which is narrower than both.`} x={{ label: "Where Astrocat may be", min: -10, max: 10, ticks: [-10, -5, 0, 5, 10] }} y={{ label: "Belief", min: 0, max: 1, ticks: [0, 0.5, 1] }}
    areas={[{ points: curve((x) => sim.bell(x, b.middle, b.spread), -10, 10, 160), tone: "main" }]} lines={[{ points: curve((x) => sim.bell(x, 0, wide), -10, 10, 160), tone: "faint" }, { points: curve((x) => sim.bell(x, read, noisy), -10, 10, 160), tone: "other", dashed: true }]} />; },
  read: ({ read, wide, noisy }) => { const b = sim.blend(read, wide, noisy); return { "Best guess": show(b.middle), "Its spread": show(b.spread, 2) }; },
  data: "none",
  missions: [
    { text: "The pale curve is where you expect Astrocat. The dashed one is the collar's reading, at 6. Make your best guess trust the collar: 5 or more.", ok: ({ read, wide, noisy }) => read === 6 && sim.blend(read, wide, noisy).middle >= 5, solve: { wide: 4, noisy: 1 }, yes: "A vague expectation and a sharp reading. The sharp one pulls harder.", ask: "Which of the two should be narrow, and which one wide?" },
    { text: "Now the other way round. The reading stays at 6, and your best guess stays at 1 or below.", ok: ({ read, wide, noisy }) => read === 6 && sim.blend(read, wide, noisy).middle <= 1, solve: { wide: 1, noisy: 4 }, yes: "You were sure, and the collar crackled. So you moved only a little.", ask: "What if the collar is very noisy, and you are nearly certain?" },
    { text: "Set both to a spread of 2. Compare the blend's spread with theirs.", ok: ({ wide, noisy }) => wide === 2 && noisy === 2, solve: { wide: 2, noisy: 2 }, yes: "It lands in the middle, with a spread of 1.41. Two vague sources together are sharper than either one.", ask: "Are both sliders at 2?" },
  ],
  after: "All three are done. Can the blend ever be less sure than the better one of its two sources?",
});

const best = (spread: number, right: number) => Math.min(...Array.from({ length: 33 }, (_, i) => sim.cost(-8 + i / 2, spread, right)));
const costOfBeing = makeLab({
  controls: { guess: slider("Where you send Astrocat", 3, -8, 8, 0.5), risk: pickOne("Danger", ["No satellite", "Satellite on the right"]), spread: slider("Spread of your belief", 4, 1, 4, 1) },
  view: ({ guess, risk, spread }) => <><Chart tall={210} summary={`Your belief about the mouse: a bell curve around 0 with a spread of ${spread}. You aim at ${show(guess)}.`} x={{ label: "Place", min: -10, max: 10, ticks: [-10, 0, 10] }} y={{ label: "Belief", min: 0, max: 0.45, ticks: [] }} areas={[{ points: curve((x) => sim.bell(x, 0, spread), -10, 10, 120), tone: "main" }]} marks={[{ x: guess, label: "aim" }]} />
    <Chart tall={200} summary={`What a miss costs. ${risk ? "Too far right costs five times as much as too far left." : "Both sides cost the same."}`} x={{ label: "How far right of the mouse you end up", min: -6, max: 6, ticks: [-6, 0, 6] }} y={{ label: "Cost", min: 0, max: 30, ticks: [0, 15, 30] }} lines={[{ points: [[-6, 6], [0, 0], [6, risk ? 30 : 6]], tone: "other" }]} /></>,
  read: ({ guess, risk, spread }) => ({ "Cost, on average": show(sim.cost(guess, spread, risk ? 5 : 1)) }),
  data: "none",
  missions: [
    { text: "The space mouse is somewhere around 0. A miss costs the same on both sides. Find the aim with the lowest average cost.", ok: ({ guess, risk, spread }) => !risk && sim.cost(guess, spread, 1) <= best(spread, 1) + 0.03, solve: { guess: 0 }, yes: "The middle of your belief. Here, the likeliest place is also the best aim.", ask: "Move the aim a little. When does the average cost stop falling?" },
    { text: "Now a satellite floats on the right. Too far right costs five times as much. Find the best aim again.", ok: ({ guess, risk, spread }) => risk === 1 && spread === 4 && sim.cost(guess, spread, 5) <= best(spread, 5) + 0.03, solve: { risk: 1, guess: -4 }, yes: "You aim at −4, although you believe that the mouse is at 0. Your belief didn't change. Your costs did.", ask: "Which side should you rather miss on? Move there, and watch the cost." },
    { text: "Your belief gets sharper: a spread of 1. Where is the best aim now?", ok: ({ guess, risk, spread }) => risk === 1 && spread === 1 && sim.cost(guess, spread, 5) <= best(spread, 5) + 0.03, solve: { spread: 1, guess: -1 }, yes: "The surer you are, the less room you need to leave. At −1, the cost is only 1.5.", ask: "Is the spread at 1? Then go back towards the middle, step by step." },
  ],
  after: "All three are done. When is the likeliest answer not the best choice?",
});

const oneOrTwo = makeLab({
  controls: { at: slider("Where you hear the voice", 0, 0, 8, 0.5), other: slider("How often another voice joins in", 5, 0, 50, 5, (v) => `${v}%`) },
  view: ({ at, other }) => <Chart summary={`Where the voice seems to come from, for every place where it could be heard. Heard at ${show(at)}, it seems to be at ${show(sim.heard(at, 1 - other / 100).seems)}.`} x={{ label: "Where it is heard (puppet at 0)", min: 0, max: 8, ticks: [0, 2, 4, 6, 8] }} y={{ label: "Where it seems to be", min: 0, max: 8, ticks: [0, 4, 8] }}
    lines={[{ points: [[0, 0], [8, 8]], tone: "faint", dashed: true }, { points: curve((x) => sim.heard(x, 1 - other / 100).seems, 0, 8, 80) }]} dots={[{ at: [at, sim.heard(at, 1 - other / 100).seems] }]} />,
  read: ({ at, other }) => { const h = sim.heard(at, 1 - other / 100); return { "It seems to be at": show(h.seems), "Chance that it is the puppet": percent(h.puppet) }; },
  data: "none",
  missions: [
    { text: "The puppet sits at 0. Find a place where the voice is heard at least 2 away, and still seems to come from within 1 of the puppet.", ok: ({ at, other }) => at >= 2 && sim.heard(at, 1 - other / 100).seems <= 1, solve: { at: 2.5 }, yes: "Heard at 2.5, and it seems to come from 0.6. Your belief in the puppet pulled the voice to its mouth.", ask: "How far can you go, before the curve jumps up to the dashed line?" },
    { text: "Find the nearest place where the voice no longer seems to belong to the puppet: a chance below 10%.", ok: ({ at, other }) => at === [...Array(17).keys()].map((i) => i / 2).find((x) => sim.heard(x, 1 - other / 100).puppet < 0.1), solve: { at: 4.5 }, yes: "Too far to be the puppet. So you let go of it, and hear the voice where it is.", ask: "Move further away, in small steps. When does the chance drop below 10%?" },
    { text: "In another theatre, a second voice joins in half of the time. Go back to 2.5, and look at what you hear now.", ok: ({ at, other }) => at === 2.5 && other === 50, solve: { at: 2.5, other: 50 }, yes: "The same sound now seems to come from 1.6. What you expect has changed, and so has what you hear.", ask: "Is the voice at 2.5, and the other slider at 50%?" },
  ],
  after: "All three are done. When is it sensible to merge what you see and what you hear, and when isn't it?",
});

export const labsC12 = { "imagined-days": imaginedDays, "two-sources": twoSources, "cost-of-being-wrong": costOfBeing, "one-or-two": oneOrTwo };
