import { useEffect, useId, useRef, useState } from "react";
import type { TimedIntro } from "../engine/lessons";
import { drawings } from "./drawings";
import { ease } from "./motion";

const labels = { puzzle: "The puzzle", principle: "The first principle", do: "What you will do", achieve: "What you will achieve" };
const names = { guide: "Guide", assistant: "Assistant" };
const clockText = (s: number) => `0:${String(Math.floor(s)).padStart(2, "0")}`;
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const MOUTH_RATE = 25; // mouth shapes per second, as recorded by tools/intros/record.py
const CHANGE = 0.55; // seconds taken by the change from one scene to the next

/** Everything on screen at one moment of the cartoon. */
function momentAt(intro: TimedIntro, time: number) {
  let first = 0;
  const scenes = intro.scenes.map((scene) => {
    const lines = intro.timing.lines.slice(first, first + scene.lines.length);
    first += scene.lines.length;
    return { ...scene, timed: lines, start: lines[0]!.start };
  });
  const index = Math.max(0, scenes.findLastIndex((s) => time >= s.start - 0.3));
  const scene = scenes[index]!;
  const end = scenes[index + 1]?.start ?? intro.timing.seconds;
  const line = Math.max(0, scene.timed.findLastIndex((l) => time >= l.start - 0.1));
  const said = scene.timed[line]!;
  const talking = time > 0 && time >= said.start && time <= said.end;
  const beat = (time - said.start) * MOUTH_RATE;
  const shape = (i: number) => Number(said.mouth[Math.min(said.mouth.length - 1, Math.max(0, i))]) / 9;
  const voice = talking ? shape(Math.floor(beat)) * (1 - (beat % 1)) + shape(Math.floor(beat) + 1) * (beat % 1) : 0;
  return { scenes, scene, index, end, line, voice, who: talking ? scene.lines[line]!.who : undefined };
}

export function IntroPlayer({ intro }: { intro: TimedIntro }) {
  const { seconds } = intro.timing;
  const audio = useRef<HTMLAudioElement>(null);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [silent, setSilent] = useState(false); // the sound could not load, so the pictures keep their own time
  const [still] = useState(reducedMotion);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    let own = time;
    const tick = (now: number) => {
      own += (now - last) / 1000;
      last = now;
      const t = silent ? own : (audio.current?.currentTime ?? own);
      setTime(Math.min(t, seconds));
      if (t >= seconds) setPlaying(false);
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // Restarting on every new time would reset the clock, so only these two restart it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, silent]);

  function seek(to: number) {
    setTime(to);
    if (audio.current) audio.current.currentTime = to;
  }

  async function toggle() {
    if (playing) {
      audio.current?.pause();
      setPlaying(false);
      return;
    }
    if (time >= seconds - 0.05) seek(0);
    if (!silent) {
      try {
        await audio.current?.play();
      } catch {
        setSilent(true);
      }
    }
    setPlaying(true);
  }

  const fresh = time === 0 && !playing;
  const clip = useId();
  const { scenes, scene, index, end, line, who, voice } = momentAt(intro, time);
  // With reduced motion, each scene is one finished picture. Before playing, show the first scene complete.
  const shown = still || fresh ? end - 0.7 : time;
  const picture = (s: (typeof scenes)[number], at: number, speaking?: typeof who) =>
    drawings[intro.lesson]![s.kind]({ t: at - s.start + 0.3, at: (n) => at - s.timed[n]!.start, who: speaking, voice: speaking ? voice : 0 });
  const before = scenes[index - 1];
  const opened = ease(time - scene.start + 0.3, CHANGE);
  const changing = !still && before && opened < 1;
  const spoken = scene.lines[line]!;

  return (
    <section className="intro" aria-label="Cartoon introduction">
      <div className="intro-head">
        <p className="kicker">{labels[scene.kind]}</p>
        <h2>{scene.title}</h2>
      </div>
      <div className="intro-stage">
        <svg viewBox="0 0 640 360" aria-hidden="true">
          {changing && picture(before, time)}
          <clipPath id={clip}>
            <circle cx="320" cy="180" r={changing ? opened * 375 : 400} />
          </clipPath>
          <g clipPath={`url(#${clip})`}>{picture(scene, shown, still ? undefined : who)}</g>
        </svg>
      </div>
      <div className="intro-controls">
        <button type="button" className={fresh ? "primary" : "action"} onClick={toggle}>
          {fresh ? `Play the intro, ${Math.round(seconds)} seconds` : playing ? "Pause" : time >= seconds - 0.05 ? "Play again" : "Play"}
        </button>
        {!fresh && (
          <>
            <input
              type="range"
              aria-label="Place in the intro"
              aria-valuetext={`${clockText(time)} of ${clockText(seconds)}`}
              min={0}
              max={seconds}
              step={0.1}
              value={time}
              onChange={(e) => seek(Number(e.target.value))}
            />
            <span className="intro-time" aria-hidden="true">
              {clockText(time)} / {clockText(seconds)}
            </span>
          </>
        )}
      </div>
      <p className="intro-caption">
        <strong>{names[spoken.who]}:</strong> {spoken.text}
      </p>
      {silent && <p className="quiet">The sound could not play, so read the words under the picture.</p>}
      <audio ref={audio} src={`./intros/${intro.lesson.toLowerCase()}.mp3`} preload="auto" onError={() => setSilent(true)} />
      <details className="transcript">
        <summary>Read it instead</summary>
        {intro.scenes.map((s) => (
          <div key={s.kind}>
            <h3>
              {labels[s.kind]}: {s.title}
            </h3>
            {s.lines.map((l) => (
              <p key={l.text}>
                <strong>{names[l.who]}:</strong> {l.text}
              </p>
            ))}
          </div>
        ))}
      </details>
    </section>
  );
}
