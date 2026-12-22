import type { BoardInput, InvestigationInput, ProjectInput } from "../../src/engine/schema";
import { c01 } from "./c01";
import { c02 } from "./c02";
import { c03 } from "./c03";

type Belief = { belief: string; tempting: string; counterexample: string };
/** Everything needed to teach one case. `cold` holds its optional extra investigations. */
export type CaseContent = {
  number: number;
  lessons: InvestigationInput[];
  board: BoardInput;
  report: ProjectInput;
  cold?: InvestigationInput[];
  misconceptions: Record<string, Belief>;
  words: Record<string, string>; // new glossary entries
};

/** The cases that are ready, in order. */
export const caseContents: CaseContent[] = [c01, c02, c03];
