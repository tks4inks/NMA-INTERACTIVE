import { readiness } from "../../content/research";
import { caseProjects, finaleProject, findProject, support, type ResearchProject } from "../engine/research";
import { Row, Section } from "./Row";

function Details({ project }: { project: ResearchProject }) {
  return (
    <>
      <p>{project.does}</p>
      <h4>By the end, you can</h4>
      <ul>
        {project.canDo.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <p>
        <strong>Do first:</strong> {project.first}.
      </p>
      <div className="button-row">
        <a className="action" href={project.open}>Open the project</a>
        <a className="action" href={project.solution}>See it solved</a>
        <a className="action" href={project.read}>Read it without running it</a>
      </div>
    </>
  );
}

const line = (p: ResearchProject) => (
  <Row key={p.id} tab={p.tab} title={p.title} note={p.name} status={p.data}>
    <Details project={p} />
  </Row>
);

function HowItWorks() {
  return (
    <p>
      Each project is a <strong>Python notebook</strong>: a page that mixes text with code you can run. It opens in Google Colab, a free
      service that runs Python on Google’s computers. You need a Google account to run it. Use “Save a copy in Drive” there, or your
      work is lost.
    </p>
  );
}

/** One project on a page of its own, which its case links to. */
export function ProjectPage({ id }: { id: string }) {
  const project = findProject(id)!;
  return (
    <div className="prose project">
      <p className="quiet">
        {project.name}, research level. {project.data}.
      </p>
      <h1>{project.title}</h1>
      <Details project={project} />
      <h2>How it works</h2>
      <HowItWorks />
      <p>
        <a href="#/research">All research projects</a>
      </p>
    </div>
  );
}

export function Research() {
  return (
    <>
      <div className="opening">
        <div>
          <h1>Research level</h1>
          <p className="lead">
            The cases teach you the ideas. Here you use them as scientists do: you derive the maths, write the code, and test it, often on
            recordings of real mice.
          </p>
          <HowItWorks />
          <p>This level is hard, and meant for people who want to do research. Expect to look things up.</p>
        </div>
      </div>
      <Section title="Are you ready?" intro="Answer each question in your head. Then open it to check.">
        {readiness.map((q, i) => (
          <Row key={q.ask} tab={String(i + 1)} title={q.ask} note="" status="Show the answer">
            <p>{q.answer}</p>
          </Row>
        ))}
      </Section>
      <Section title="Support units" intro="Skills that every project needs. Unit 1 is the best place to start.">
        {support.map(line)}
      </Section>
      <Section title="Case projects" intro="One for each case. Do the case first.">
        {caseProjects.map(line)}
      </Section>
      <Section title="Finale" intro="A small research project from start to end.">
        {line(finaleProject)}
      </Section>
    </>
  );
}
