import type { BoardInput, InvestigationInput, ProjectInput } from "../../src/engine/schema";
import { c01 } from "./c01";
import { c02 } from "./c02";
import { c03 } from "./c03";
import { c04 } from "./c04";
import { c05 } from "./c05";
import { c06 } from "./c06";
import { c07 } from "./c07";
import { c08 } from "./c08";
import { c09 } from "./c09";
import { c10 } from "./c10";
import { c11 } from "./c11";
import { c12 } from "./c12";
import { c13 } from "./c13";
import { c14 } from "./c14";
import { c15 } from "./c15";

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
export const caseContents: CaseContent[] = [c01, c02, c03, c04, c05, c06, c07, c08, c09, c10, c11, c12, c13, c14, c15];
