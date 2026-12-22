import { finale, isDone, lessonHref, openCases, qualifyingCase, ranksOf, type Lesson } from "../engine/lessons";
import { save, useProgress } from "../progress/store";
import { figures } from "../report/figures";

/** Every page the learner has written, ready to print or save as a PDF. */
export function Report() {
  const { progress } = useProgress();
  const pages = [qualifyingCase, ...openCases.map((c) => c.report), finale];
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
      {isDone(finale, progress) && <Certificate pages={done.length} of={pages.length} />}
      {done.map((p) => <ReportPage key={p.code} page={p} />)}
      {next && <p className="no-print"><a href={lessonHref(next)}>Next page: {next.title}</a></p>}
    </div>
  );
}

/** The certificate. It asks for a name, which stays in this browser, and it is the same for every result. */
function Certificate({ pages, of }: { pages: number; of: number }) {
  const { progress } = useProgress();
  const { name, on } = progress.certificate;
  return (
    <>
      <div className="no-print stack">
        <h2>Your certificate</h2>
        <p>You have answered your own question. The certificate is the same whether your answer was yes, no, or “I can’t tell”. A fair test with a disappointing result is good science.</p>
        <label className="question" htmlFor="certificate-name">Which name should it show?</label>
        <input id="certificate-name" type="text" autoComplete="off" maxLength={60} value={name} onChange={(e) => save.certificate(e.target.value)} />
        <p className="quiet">The name stays in this browser. It is printed as the first page of your report.</p>
      </div>
      <section className="certificate" aria-label="Certificate">
        <p className="kicker">NMA Interactive</p>
        <p className="certificate-name">{name.trim() || "Your name"}</p>
        <p>asked a question about how a mouse’s brain decides between left and right, tested the answer fairly on trials kept aside, tried to break it, and wrote down what it does not show.</p>
        <p>{pages} of {of} pages of the Case Report written.{ranksOf(progress).length > 0 && ` Rank: ${ranksOf(progress).at(-1)}.`}</p>
        <p className="quiet">{on ? `${longDate(on)}. ` : ""}A free course, adapted from Neuromatch Academy, and not issued by it.</p>
      </section>
    </>
  );
}
const longDate = (day: string) => new Date(`${day}T12:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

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
