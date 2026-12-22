import { useState } from "react";
import { Slider } from "../../components/Slider";
import { useMissions } from "../missions";
import type { LabProps } from "../registry";
import { limits, names, requests, voltageOf } from "./sim";

export function LetterMachine({ report }: LabProps) {
  const [letters, setLetters] = useState(requests[0]!.start);
  const [run, setRun] = useState<"none" | "missed" | "fitted">("none");
  const { mission, solved, reply, clear, answer } = useMissions(requests, report);
  const voltage = voltageOf(letters);
  const shown = run !== "none" || !mission;

  function tryIt() {
    if (!mission) return;
    const right = voltage === mission.target;
    answer(right, right ? `Yes, it reaches ${voltage}.` : `It reaches ${voltage}. ${mission.ask}`);
    setRun(right ? "fitted" : "missed");
  }
  function next() {
    if (mission) setLetters(mission.start);
    setRun("none");
    clear();
  }
  // After a right answer the machine keeps the numbers on show until the learner asks for the next request.
  const waiting = run === "fitted";

  return (
    <>
      <p className="ticket">
        {waiting ? "The numbers fit." : mission ? <><strong>Request {solved + 1} of {requests.length}.</strong> Make the voltage settle at {mission.target}. Only {mission.free} can move.</> : "All four requests are done. Every slider is free now."}
      </p>
      <p className="formula" aria-live="polite">
        <span>{letters.Rest}<small>Rest</small></span> + <span>{letters.Grip}<small>Grip</small></span> × <span>{letters.Push}<small>Push</small></span> = <span>{shown ? voltage : "?"}<small>Voltage</small></span>
      </p>
      {names.map((n) => (
        <Slider key={n} label={n} value={letters[n]} {...limits[n]} disabled={waiting || (mission && mission.free !== n)}
          onChange={(v) => { setLetters({ ...letters, [n]: v }); setRun("none"); clear(); }} />
      ))}
      {waiting ? (
        <button type="button" className="action" onClick={next}>{mission ? "Next request" : "Free all the sliders"}</button>
      ) : (
        <button type="button" className="action" onClick={tryIt} aria-disabled={!mission}>Try it</button>
      )}
      <p className="lab-reply" aria-live="polite">{reply}</p>
    </>
  );
}
