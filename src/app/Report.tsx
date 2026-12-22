import { isDone, lessonHref, openCases, qualifyingCase, ranksOf, type Lesson } from "../engine/lessons";
import { useProgress } from "../progress/store";
import { figures } from "../report/figures";

/** Every page the learner has written, ready to print or save as a PDF. */
export function Report() {
  const { progress } = useProgress();
  const pages = [qualifyingCase, ...openCases.map((c) => c.report)];
  const done = pages.filter((p) => isDone(p, progress));
  const next = pages.find((p) => !isDone(p, progress));
  return (
    <div className="prose report-pages">
      <h1>Your Case Report</h1>
      <p>{done.length} of {pages.length} pages written.{ranksOf(progress).length > 0 && ` Your rank: ${ranksOf(progress).at(-1)}.`}</p>
      {done.length > 0 ? (
        <button type="button" className="action no-print" onClick={() => window.print()}>Print it, or save it as a PDF</button>
      ) : (
        <p>Each case ends with a page for this report, in your own words. The first one comes from the Qualifying Case.</p>
      )}
      {done.map((p) => <ReportPage key={p.code} page={p} />)}
      {next && <p className="no-print"><a href={lessonHref(next)}>Next page: {next.title}</a></p>}
    </div>
  );
}

function ReportPage({ page }: { page: Lesson }) {
  const { progress } = useProgress();
  const figure = page.figure ? figures[page.figure] : undefined;
  const board = openCases.find((c) => c.report === page)?.board;
  const solved = board && progress.boards.includes(board.track);
  return (
    <section className="report-page">
      <h2>{page.title}</h2>
      {figure && <figure><figure.Draw /><figcaption>{figure.caption}</figcaption></figure>}
      <dl className="glossary">
        {page.beats.map((b) => b.kind === "explain" && (
          <div key={b.id}><dt>{b.ask}</dt><dd>{progress.answers[`${page.code}/${b.id}`]?.text.trim() || "Not written yet."}</dd></div>
        ))}
      </dl>
      {solved && <p>{board.solved}</p>}
      <p className="no-print"><a href={lessonHref(page)}>Change this page</a></p>
    </section>
  );
}
