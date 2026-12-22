import * as content from "../../content/research";
import { Project } from "./research-schema";

const repository = "tks4inks/NMA-INTERACTIVE/blob/main/research/notebooks";

function ready(project: Project, name: string, tab: string) {
  const { file, ...rest } = Project.parse(project);
  const colab = `https://colab.research.google.com/github/${repository}/${file}`;
  return { ...rest, file, name, tab, id: file.split("_")[0]!, open: `${colab}.ipynb`, solution: `${colab}_solution.ipynb`, read: `https://github.com/${repository}/${file}.ipynb` };
}

export type ResearchProject = ReturnType<typeof ready>;

export const support = content.support.map((p, i) => ready(p, `Support unit ${i + 1}`, `S${i + 1}`));
export const caseProjects = content.caseProjects.map((p, i) => ready(p, `Case ${i + 1}`, String(i + 1)));
export const finaleProject = ready(content.finaleProject, "Finale", "?");
export const projects = [...support, ...caseProjects, finaleProject];

export const findProject = (id: string) => projects.find((p) => p.id === id);
