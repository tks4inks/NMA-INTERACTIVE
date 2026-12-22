import { Chart, curve } from "../../components/Chart";
import { Heat } from "../../components/Heat";
import { makeLab, pickOne, slider } from "../make";
import * as sim from "./c07.sim";

const show = (n: number, places = 1) => String(Number(n.toFixed(places))).replace(/^-/, "−").replace(/^−0$/, "0");
const turning = (s: number) => (Math.abs(s) < 0.01 ? "it stands still" : `${show(Math.abs(s))} turns a second${s < 0 ? ", backwards" : ""}`);

const filmTheWheel = makeLab({
  controls: { frames: slider("Pictures a second", 40, 4, 40) },
  view: ({ frames }) => { const s = sim.seems(9, frames); return <Chart summary={`A spot on a wheel that turns 9 times a second goes up and down. ${frames} pictures a second catch it at the dots. The dots seem to lie on a wave with ${show(Math.abs(s))} turns a second.`} x={{ label: "Time in seconds", min: 0, max: 1, ticks: [0, 0.5, 1] }} y={{ label: "Height of the spot", min: -1.2, max: 1.2, ticks: [-1, 0, 1] }}
    lines={[{ points: curve((t) => Math.sin(2 * Math.PI * 9 * t + 0.6), 0, 1, 300), tone: "faint" }, { points: curve((t) => Math.sin(2 * Math.PI * s * t + 0.6), 0, 1, 300), tone: "main" }]} dots={Array.from({ length: frames + 1 }, (_, i) => ({ at: [i / frames, Math.sin((2 * Math.PI * 9 * i) / frames + 0.6)] as const, tone: "other" as const }))} />; },
  read: ({ frames }) => ({ "The wheel really does": "9 turns a second", "In your film": turning(sim.seems(9, frames)) }),
  missions: [
    { text: "The wheel turns 9 times a second. Film it so that it seems to stand still.", ok: ({ frames }) => sim.seems(9, frames) === 0, solve: { frames: 9 }, yes: "One picture for each full turn. The spot is always in the same place when you look.", ask: "What if you always looked at the moment when the spot is back?" },
    { text: "Now make the wheel seem to turn backwards.", ok: ({ frames }) => sim.seems(9, frames) < 0, solve: { frames: 10 }, yes: "Each picture comes a little before the turn is complete. So the spot seems to creep back.", ask: "Try a few more pictures a second. Where is the spot, if the turn isn't quite finished?" },
    { text: "Find the smallest number of pictures a second that shows the true speed.", ok: ({ frames }) => frames === 19, solve: { frames: 19 }, yes: "More than 2 pictures for each turn: more than 18 a second. Below that, the film invents a wheel that isn't there.", ask: "Go down from 40, one step at a time. When does the film first go wrong?" },
  ],
  after: "All three are done. How often must you measure a brain wave that swings 100 times a second?",
});

const mixTheChord = makeLab({
  controls: { a: slider("Strength of 3 waves a second", 0, 0, 2, 0.1), b: slider("Strength of 7 waves a second", 0, 0, 2, 0.1), c: slider("Strength of 12 waves a second", 0, 0, 2, 0.1), which: pickOne("Signal", ["Clean signal", "Noisy signal"]), look: pickOne("Show", ["The wave", "Its strengths"]) },
  view: ({ a, b, c, which, look }) => {
    const trace = sim.chord(which);
    if (look) return <Chart summary={`How strong each pitch is in the signal. The strongest are ${which ? "7, 12 and 3" : "3 and 12"} waves a second.`} x={{ label: "Waves a second", min: 0.4, max: 15.6, ticks: [1, 3, 7, 12, 15] }} y={{ label: "Strength", min: 0, max: 2, ticks: [0, 1, 2] }} bars={sim.strengthsOf(trace).map((high, i) => ({ from: i + 0.65, to: i + 1.35, high, tone: "other" }))} dots={[a, b, c].map((v, i) => ({ at: [sim.notes[i]!, v] as const }))} />;
    return <Chart summary={`The signal, and your mix of three waves. They differ by ${show(sim.chordError(which, [a, b, c]), 2)} on average.`} x={{ label: "Time in seconds", min: 0, max: 1, ticks: [0, 0.5, 1] }} y={{ label: "Signal", min: -3, max: 3, ticks: [-3, 0, 3] }} lines={[{ points: trace.map(([t, v]) => [t, Math.max(-3, Math.min(3, v))] as const), tone: "other" }, { points: curve((t) => Math.max(-3, Math.min(3, sim.mix([a, b, c], t))), 0, 1, 200) }]} />;
  },
  read: ({ a, b, c, which }) => ({ "Difference from the signal": show(sim.chordError(which, [a, b, c]), 2) }),
  missions: [
    { text: "Two of the three waves were mixed into the clean signal. Match it: a difference of 0.1 or less.", ok: ({ a, b, c, which }) => !which && sim.chordError(0, [a, b, c]) <= 0.1, solve: { a: 1.5, c: 0.5 }, yes: "A complicated wiggle, made of two simple waves. You took it apart.", ask: "Look at the slow up and down first. How often does it happen in the second?" },
    { text: "The noisy signal is hard to read by eye. Let the computer show its strengths instead.", ok: ({ which, look }) => which === 1 && look === 1, solve: { which: 1, look: 1 }, yes: "Three bars stand out from the grass. The noise is spread thinly over every pitch, and the waves are not.", ask: "Did you choose both the noisy signal and its strengths?" },
    { text: "Set your three sliders to match the three tall bars, each within 0.15.", ok: ({ a, b, c, which }) => which === 1 && [a, b, c].every((v, i) => Math.abs(v - sim.strengthsOf(sim.chord(1))[sim.notes[i]! - 1]!) <= 0.15), solve: { a: 0.4, b: 1, c: 0.8 }, yes: "The recipe was 0.5, 1 and 0.8. The bars came close, in spite of the noise.", ask: "Your dots should sit on top of the bars at 3, 7 and 12. Which one doesn't?" },
  ],
  after: "All three are done. Look at the bars once more. Can they tell you when the waves began?",
});

const slidingWindow = makeLab({
  controls: { width: slider("Width of the window", 4, 4, 300, 4, (v) => `${v} ms`), keep: pickOne("Keep", ["What passes the window", "What is left over"]) },
  view: ({ width, keep }) => { const s = sim.smooth(sim.recording, width); return <Chart summary={`A noisy recording with a slow wave and three fast spikes, after a window of ${width} milliseconds.`} x={{ label: "Time in milliseconds", min: 0, max: 1000, ticks: [0, 500, 1000] }} y={{ label: "Voltage (µV)", min: -40, max: 70, ticks: [-40, 0, 40] }} lines={[{ points: sim.recording.map((v, i) => [i * 2, Math.max(-40, Math.min(70, v))] as const), tone: "faint" }, { points: s.map((v, i) => [i * 2, Math.max(-40, Math.min(70, keep ? sim.recording[i]! - v : v))] as const), tone: "main" }]} />; },
  read: ({ width, keep }): Record<string, string> => (keep ? { "Tallest spike": `${show(Math.max(...sim.recording.map((v, i) => v - sim.smooth(sim.recording, width)[i]!)), 0)} µV`, "Slow wave": width < 160 ? "mostly gone" : "still in there" } : { "Distance from the true wave": show(sim.waveError(width)), "Height of the wave": `${show((100 * sim.height(width)) / 20, 0)}% of the true one` }),
  missions: [
    { text: "Under the noise lies a slow wave. Choose a window that brings you within 2.4 of it.", ok: ({ width, keep }) => !keep && sim.waveError(width) < 2.4, solve: { width: 60 }, yes: "Each point became the mean of its neighbours. Noise goes up as often as down, so it averages out.", ask: "Is the line still jagged, or is it already flattened?" },
    { text: "More is better, says your assistant. Widen the window until less than half of the wave is left.", ok: ({ width, keep }) => !keep && sim.height(width) < 10, solve: { width: 200 }, yes: "Now the window averages hills with valleys. The filter took away the thing that you were looking for.", ask: "The wave has a hill of about 170 milliseconds. What if the window covers it all?" },
    { text: "Now you want the fast spikes. Keep what is left over, with a window that takes the slow wave out: 100 ms or less.", ok: ({ width, keep }) => keep === 1 && width <= 100 && width >= 20, solve: { keep: 1, width: 60 }, yes: "The same recording holds slow waves and fast spikes. The filter decides which of them you see.", ask: "Did you switch to what is left over? And is the window neither tiny nor huge?" },
  ],
  after: "All three are done. The spikes have small dips beside them now. Were those in the brain, or did the filter make them?",
});

const whenAndWhat = makeLab({
  controls: { width: slider("Width of the window", 50, 50, 1000, 50, (v) => `${v} ms`) },
  view: ({ width }) => { const g = sim.spectrogram(width); return <Heat summary={`Time runs across and pitch runs up. ${sim.apart(width) ? "Three separate stripes" : "Blurred stripes"}: one in the first second, and ${sim.apart(width) ? "two" : "one broad one"} in the second.`} rows={sim.pitches.map((_, i) => g.map((c) => c[sim.pitches.length - 1 - i]!))} left={["31", "4"]} under={["0", "2 s"]} bottom="Time in seconds" side="Waves a second" />; },
  read: ({ width }) => ({ "Time is known to within": `${width} ms`, "Pitch is known to within": `${show(2000 / width, 0)} waves a second` }),
  missions: [
    { text: "In the second half, two notes sound at once. Find the narrowest window that shows them as two stripes.", ok: ({ width }) => width === 300, solve: { width: 300 }, yes: "To tell two notes apart, you must listen for a while. But look at the change in the middle: it got blurry.", ask: "Widen the window step by step. When does the thick band split into two?" },
    { text: "When exactly did the rhythm change? Get the time sharp to within 100 milliseconds.", ok: ({ width }) => width <= 100, solve: { width: 100 }, yes: "The change at one second is sharp now. And the two notes have melted into one blur.", ask: "A wide window mixes before and after. What would a narrow one do?" },
    { text: "Try to get both: two separate notes, and the time to within 400 milliseconds.", ok: ({ width }) => sim.apart(width) && width <= 400, solve: { width: 350 }, yes: "That is a compromise, and there is no way around it. Sharper in time means blurrier in pitch.", ask: "What is the smallest window that kept the notes apart?" },
  ],
  after: "All three are done. Which window would you take to find the moment when a mouse falls asleep?",
});

export const labsC07 = { "film-the-wheel": filmTheWheel, "mix-the-chord": mixTheChord, "sliding-window": slidingWindow, "when-and-what": whenAndWhat };
