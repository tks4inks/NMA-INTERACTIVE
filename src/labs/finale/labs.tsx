import { useState } from "react";
import { Chart } from "../../components/Chart";
import { Slider } from "../../components/Slider";
import { makeLab, pickOne, slider } from "../make";
import type { LabProps } from "../registry";
import * as sim from "./sim";

const percent = (v: number) => `${Math.round(100 * v + 1e-9)}%`;
const show = (n: number) => String(Number(n.toFixed(2))).replace(/^-/, "−");
const memo = <T,>(f: (key: string) => T) => { const seen = new Map<string, T>(); return (key: string) => { if (!seen.has(key)) seen.set(key, f(key)); return seen.get(key)!; }; };
const nums = (key: string) => key.split(" ").map(Number);
const mean = (list: number[]) => list.reduce((s, v) => s + v, 0) / list.length;

const { x, y, evidence } = sim.training;
/** Trials sorted by the pictures: far stronger on the left, a bit stronger, about equal, and so on. */
const byPicture = (e: number) => (e < -0.375 ? 0 : e < -0.125 ? 1 : e < 0.125 ? 2 : e < 0.375 ? 3 : 4);
const picks = [0, 1, 2, 3, 4].map((g) => y.filter((_, i) => byPicture(evidence[i]!) === g));
const gaps = x[0]!.map((_, j) => sim.gapOf(j));
const firstLook = makeLab({
  controls: { what: pickOne("Look at", ["The choices", "One neuron", "All neurons"], 1), who: slider("Neuron", 100, 1, 200) },
  view: ({ what, who }) =>
    what === 0 ? <Chart summary={`Share of right turns, from much stronger on the left to much stronger on the right: ${picks.map((p) => percent(mean(p))).join(", ")}.`} x={{ label: "Which picture is stronger", min: 0, max: 5, ticks: [] }} y={{ label: "Turned right (%)", min: 0, max: 105, ticks: [0, 50, 100] }} bars={picks.map((p, i) => ({ from: i + 0.15, to: i + 0.85, high: 100 * mean(p) }))} labels={["left", "", "equal", "", "right"].flatMap((text, i) => (text ? [{ at: [i + 0.5, 100] as const, text }] : []))} />
    : what === 1 ? <Chart summary={`Activity of neuron ${who} on 100 trials. On right trials, it is higher by ${show(gaps[who - 1]!)} on average.`} x={{ label: "Activity, compared with its usual level", min: -4, max: 4, ticks: [-4, 0, 4] }} y={{ label: "Choice", min: 0, max: 3, ticks: [] }} dots={x.map((row, i) => ({ at: [Math.max(-3.9, Math.min(3.9, row[who - 1]!)), 1 + y[i]! + 0.03 * ((i % 11) - 5)], small: true, tone: y[i] ? "main" as const : "other" as const }))} labels={[{ at: [-3.5, 2], text: "right" }, { at: [-3.5, 1], text: "left" }]} />
    : <Chart summary="How much each of 200 neurons differs between right and left trials. Most stay close to zero. The largest are among the first 16." x={{ label: "Neuron", min: 0, max: 200, ticks: [1, 50, 100, 150, 200] }} y={{ label: "Right minus left", min: -1.2, max: 1.2, ticks: [-1, 0, 1] }} marks={[{ y: 0 }]} bars={gaps.map((high, i) => ({ from: i, to: i + 1, high }))} />,
  read: ({ what, who }): Record<string, string> => (what === 1 ? { "Right minus left": show(gaps[who - 1]!) } : { "Right turns": `${y.filter(Boolean).length} of ${y.length}` }),
  missions: [
    { text: "Start with the mouse. How do its choices go with the pictures?", ok: ({ what }) => what === 0, solve: { what: 0 }, yes: "Clear pictures, clear choices. With equal pictures it goes both ways, and overall it turns right a bit more often.", ask: "Which button shows what the mouse did?" },
    { text: "Now find one neuron whose activity differs by 0.7 or more between left and right trials.", ok: ({ what, who }) => what === 1 && Math.abs(gaps[who - 1]!) >= 0.7, solve: { what: 1, who: 3 }, yes: "The two rows of dots are shifted, and still overlap a lot. One neuron alone will often be mistaken.", ask: "Look at all neurons first. Which of the bars are tall?" },
    { text: "Look at all 200 neurons at once.", ok: ({ what }) => what === 2, solve: { what: 2 }, yes: "Most differ a little, and that can be chance. With 200 neurons, a few will look special for no reason.", ask: "Which button shows everyone?" },
  ],
  after: "All three are done. Look around as long as you like. Which three things did you notice?",
});

const sizes = [5, 10, 20, 50, 100, 200];
const trained = memo((key) => { const [kind, n] = nums(key); return sim.train(kind!, sim.training, n!); });
const scores = memo((key) => { const f = trained(key); return { seen: sim.score(f, sim.training), unseen: sim.score(f, sim.hidden) }; });
type Test = { key: string; name: string; score: number };
/** The learner picks a decoder and opens the hidden trials. Every look is counted and stays in the list. */
function FinalTest({ report }: LabProps) {
  const [kind, setKind] = useState(0);
  const [size, setSize] = useState(2);
  const [tests, setTests] = useState<Test[]>([]);
  const key = `${kind} ${sizes[size]}`;
  const now = scores(key);
  const open = () => { const all = [...tests, { key, name: `${sim.decoders[kind]}, ${sizes[size]} neurons`, score: now.unseen }]; setTests(all); report({ tests: all.length }); };
  const shown = tests.slice(-5);
  return (
    <>
      <p className="tag">Simulated data</p>
      <div className="button-row" role="group" aria-label="Decoder">{sim.decoders.map((d, i) => <button key={d} type="button" className="action" aria-pressed={i === kind} onClick={() => setKind(i)}>{d}</button>)}</div>
      <Slider label="Neurons it may use" value={size} min={0} max={5} step={1} text={String(sizes[size])} onChange={setSize} />
      <dl className="readouts" aria-live="polite">
        <div><dt>Always guessing right</dt><dd>{percent(sim.commoner)}</dd></div>
        <div><dt>On the training trials</dt><dd>{percent(now.seen)}</dd></div>
        <div><dt>On hidden trials</dt><dd>{tests.some((t) => t.key === key) ? percent(now.unseen) : "sealed"}</dd></div>
      </dl>
      <button type="button" className="action" disabled={tests.some((t) => t.key === key)} onClick={open}>Open the hidden trials</button>
      {shown.length > 0 && (
        <>
          <Chart summary={`Your tests on 400 hidden trials: ${shown.map((t) => `${t.name}: ${percent(t.score)}, give or take ${percent(sim.luck(t.score, 400))}`).join("; ")}. Always guessing right gets ${percent(sim.commoner)}.`} x={{ label: "Your tests, in order", min: 0, max: 5, ticks: [] }} y={{ label: "Right on hidden trials (%)", min: 40, max: 100, ticks: [40, 60, 80, 100] }} marks={[{ y: 100 * sim.commoner, label: "always \"right\"" }]}
            dots={shown.map((t, i) => ({ at: [i + 0.5, 100 * t.score] }))} lines={shown.map((t, i) => { const l = sim.luck(t.score, 400); return { points: [[i + 0.5, 100 * (t.score - l)], [i + 0.5, 100 * (t.score + l)]] }; })} />
          <ol>{tests.map((t) => <li key={t.key}>{t.name}: {percent(t.score)}, give or take {percent(sim.luck(t.score, 400))}</li>)}</ol>
          <p role="status">{tests.length === 1 ? "That is your result. The line shows how far luck could move it. Note it down." : `You have opened the hidden trials ${tests.length} times. The best of several looks is partly luck, so say in your report how often you looked.`}</p>
        </>
      )}
    </>
  );
}

const shuffles = memo((key) => { const [kind, n] = nums(key); return sim.shuffled(kind!, n!, 10); });
const losses = memo((key) => { const [kind, n] = nums(key); return [0, 1, 2, 4].map((d) => (d ? sim.without(kind!, n!, d) : scores(key).unseen)); });
const slips = memo((key) => {
  const f = trained(key);
  const ok = sim.right(f, sim.hidden);
  const share = (groups: number, group: (i: number) => number) => Array.from({ length: groups }, (_, g) => { const own = ok.filter((_, i) => group(i) === g); return own.length ? 1 - mean(own) : 0; });
  return { sure: share(4, (i) => Math.min(3, Math.floor(8 * Math.abs(f(sim.hidden.x[i]!) - 0.5)))), picture: share(5, (i) => byPicture(sim.hidden.evidence[i]!)) };
});
const bars = (values: number[]) => values.map((v, i) => ({ from: i + 0.15, to: i + 0.85, high: 100 * v }));
const few = [5, 20, 50, 200];
const keyOf = (v: { kind: number; size: number }) => `${v.kind} ${few[v.size]}`;
const breakIt = makeLab({
  controls: { kind: pickOne("Decoder", [...sim.decoders]), size: pickOne("Neurons", few.map((n) => `${n} neurons`), 1), attack: pickOne("Try to break it", ["Leave it alone", "Shuffle the choices", "Take the best neurons away", "Mistakes, by picture", "Mistakes, by how sure it is"]) },
  view: (v) => {
    const key = keyOf(v);
    const score = scores(key).unseen;
    if (v.attack === 0) return <Chart tall={220} summary={`Your decoder is right on ${percent(score)} of hidden trials.`} x={{ label: "Lazy guess, and your decoder", min: 0, max: 2, ticks: [] }} y={{ label: "Right on hidden trials (%)", min: 0, max: 100 }} bars={bars([sim.commoner, score])} />;
    if (v.attack === 1) return <Chart tall={220} summary={`Trained ten times on shuffled choices, it gets between ${percent(Math.min(...shuffles(key)))} and ${percent(Math.max(...shuffles(key)))}. With the real choices, ${percent(score)}.`} x={{ label: "Ten rounds with shuffled choices", min: 0, max: 11, ticks: [1, 5, 10] }} y={{ label: "Right on hidden trials (%)", min: 20, max: 100, ticks: [20, 50, 80] }} marks={[{ y: 100 * score, label: "with the real choices" }, { y: 50 }]} dots={shuffles(key).map((s, i) => ({ at: [i + 1, 100 * s], tone: "other" as const }))} />;
    if (v.attack === 2) return <Chart tall={220} summary={`Right on hidden trials without the best 0, 1, 2 and 4 neurons: ${losses(key).map(percent).join(", ")}.`} x={{ label: "Best neurons taken away", min: 0, max: 4, ticks: [] }} y={{ label: "Right on hidden trials (%)", min: 0, max: 100 }} marks={[{ y: 100 * sim.commoner }]} bars={bars(losses(key))} labels={["none", "1", "2", "4"].map((text, i) => ({ at: [i + 0.5, 8] as const, text }))} />;
    const [values, names, label] = v.attack === 3 ? [slips(key).picture, ["left", "", "equal", "", "right"], "Which picture is stronger"] : [slips(key).sure, ["unsure", "", "", "sure"], "How sure the decoder is"];
    return <Chart tall={220} summary={`Share of mistakes on hidden trials, in groups from ${names[0]} to ${names.at(-1)}: ${values.map(percent).join(", ")}.`} x={{ label, min: 0, max: values.length, ticks: [] }} y={{ label: "Mistakes (%)", min: 0, max: 60, ticks: [0, 20, 40, 60] }} bars={bars(values)} labels={names.flatMap((text, i) => (text ? [{ at: [i + 0.5, 55] as const, text }] : []))} />;
  },
  read: (v) => ({ "Right on hidden trials": percent(scores(keyOf(v)).unseen), "Always guessing right": percent(sim.commoner) }),
  missions: [
    { text: "Set your own decoder. Then deal the training choices out again at random, so that they fit no trial any more, and train it ten times.", ok: ({ attack }) => attack === 1, solve: { attack: 1 }, yes: "With shuffled choices, it does no better than a guess. So your real score came from the link between cells and choices.", ask: "Which attack destroys the link between the cells and the choice?" },
    { text: "Take away the neurons that differ most between left and right, and train again.", ok: ({ attack }) => attack === 2, solve: { attack: 2 }, yes: "It gets worse, step by step. How quickly it falls shows how much hangs on a few cells.", ask: "Which attack takes neurons away?" },
    { text: "Look at its mistakes. Sort them by how sure the decoder was.", ok: ({ attack }) => attack === 4, solve: { attack: 4 }, yes: "Where it is unsure, it is often mistaken. That is good news: it knows when not to trust itself.", ask: "Did you compare both ways to sort the mistakes?" },
  ],
  after: "All three are done. Sort the mistakes by picture as well. Are hard pictures also hard for the decoder?",
});

export const labsFinale = { "first-look": firstLook, "final-test": { Lab: FinalTest, best: { tests: 1 } }, "break-it": breakIt };
