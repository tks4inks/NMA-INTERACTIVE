import { useState } from "react";
import { Plot } from "../../components/Plot";
import { Slider } from "../../components/Slider";
import type { LabProps } from "../registry";
import { askAbout, enough, ENOUGH, machines, MAX_INPUT, shapes, type Shape } from "./sim";

export function MysteryMachines({ report }: LabProps) {
  const [at, setAt] = useState(0);
  const [input, setInput] = useState(2);
  const [tested, setTested] = useState<number[]>([]);
  const [reply, setReply] = useState("");
  const machine = machines[at % machines.length]!;
  const done = at >= machines.length;
  const dots = [...tested].sort((a, b) => a - b).map((x): [number, number] => [x, machine.rule(x)]);

  function run() {
    if (!tested.includes(input)) setTested([...tested, input]);
    setReply(`In goes ${input}. Out comes ${machine.rule(input)}.`);
  }
  function name(shape: Shape) {
    if (!enough(tested)) return setReply(`Can you be sure yet? Test at least ${ENOUGH} inputs, with some low and some high.`);
    if (shape !== machine.shape) return setReply(askAbout[shape]);
    setAt(at + 1);
    setTested([]);
    setReply(`Yes. That machine is a ${shape.toLowerCase()}.`);
    report({ named: Math.min(at + 1, machines.length) });
  }
  return (
    <>
      <p className="ticket">{done ? "All three machines are named. Run them again if you like." : <><strong>Machine {at + 1} of {machines.length}.</strong> Its rule is hidden. Test it, then name its shape.</>}</p>
      <Plot live dots={dots} x={{ label: "Input", min: 0, max: MAX_INPUT, ticks: [0, 2, 4, 6, 8, 10] }} y={{ label: "Output", min: 0, max: 45, ticks: [0, 10, 20, 30, 40] }}
        summary={dots.length ? dots.map(([x, y]) => `Input ${x}, output ${y}.`).join(" ") : "No dots yet."} />
      <Slider label="Input" value={input} max={MAX_INPUT} onChange={setInput} />
      <button type="button" className="action" onClick={run}>Run the machine</button>
      <ul className="options tool-buttons" aria-label="Shapes">
        {shapes.map((s) => <li key={s}><button type="button" onClick={() => name(s)}>{s}</button></li>)}
      </ul>
      <p className="lab-reply" aria-live="polite">{reply}</p>
    </>
  );
}
