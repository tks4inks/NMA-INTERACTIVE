import type { BoardInput, InvestigationInput, ProjectInput } from "../../src/engine/schema";

/** Everything needed to teach one case. `cold` holds its optional extra investigations. */
export type CaseContent = { number: number; lessons: InvestigationInput[]; board: BoardInput; report: ProjectInput; cold?: InvestigationInput[] };

/** The cases that are ready, in order. */
export const caseContents: CaseContent[] = [];
