import { useState } from "react";
import type { LabProps } from "./registry";

/** Steps a learner through a list of requests. A wrong try gets a question, and never costs anything. */
export function useMissions<M>(missions: readonly M[], report: LabProps["report"]) {
  const [solved, setSolved] = useState(0);
  const [reply, setReply] = useState("");
  return {
    mission: missions[solved], // undefined once all are solved
    solved,
    reply,
    clear: () => setReply(""),
    answer(right: boolean, words: string) {
      setReply(words);
      if (!right) return;
      setSolved(solved + 1);
      report({ solved: solved + 1 });
    },
  };
}
