import type { ReactNode } from "react";
import { useMissions } from "./missions";
import type { LabProps } from "./registry";

export type Mission = { text: string; ask: string; yes: string };

type Props<M extends Mission> = {
  missions: readonly M[];
  report: LabProps["report"];
  kind?: string; // what a mission is called, such as "Request"
  button: string;
  after: string; // shown once every mission is done
  right: (mission: M, index: number) => boolean;
  onSolved?: () => void;
  children: ReactNode;
};

/** A lab with a list of requests: read one, set the controls, check. A miss gets the mission's question. */
export function MissionFrame<M extends Mission>({ missions, report, kind = "Request", button, after, right, onSolved, children }: Props<M>) {
  const { mission, solved, reply, answer } = useMissions(missions, report);
  function check() {
    if (!mission) return;
    const ok = right(mission, solved);
    answer(ok, ok ? mission.yes : mission.ask);
    if (ok) onSolved?.();
  }
  return (
    <>
      <p className="ticket">{mission ? <><strong>{kind} {solved + 1} of {missions.length}.</strong> {mission.text}</> : after}</p>
      {children}
      <button type="button" className="action" onClick={check} aria-disabled={!mission}>{button}</button>
      <p className="lab-reply" aria-live="polite">{reply}</p>
    </>
  );
}
