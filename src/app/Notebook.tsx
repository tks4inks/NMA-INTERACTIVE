import { useState, type ChangeEvent } from "react";
import { allClues, isDone, lessons, ranksOf } from "../engine/lessons";
import { ClueCard } from "../lesson/Beats";
import { empty, parseProgress, save, useProgress } from "../progress/store";

export function Notebook() {
  const { progress } = useProgress();
  const [message, setMessage] = useState("");
  const [erasing, setErasing] = useState(false);
  const found = allClues.filter(({ clue }) => "clueId" in clue && progress.clues.includes(clue.clueId));
  const written = lessons.flatMap((lesson) =>
    lesson.beats.flatMap((b) => {
      const text = b.kind === "explain" && progress.answers[`${lesson.code}/${b.id}`]?.text.trim();
      return b.kind === "explain" && text ? [{ id: lesson.code, ask: b.ask, text }] : [];
    }),
  );

  function download() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(progress, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "nma-interactive-progress.json";
    a.click();
    URL.revokeObjectURL(url);
    setMessage("Your backup file is saved. Keep it somewhere safe.");
  }

  async function restore(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    try {
      save.replace(parseProgress(await file.text()));
      setMessage("Your progress is back.");
    } catch {
      setMessage("That file is not a backup from this course, so nothing was changed.");
    }
    input.value = "";
  }

  return (
    <div className="prose">
      <h1>Your notebook</h1>
      <p>
        {lessons.filter((l) => isDone(l, progress)).length} of {lessons.length} open lessons finished. {progress.stars.length} insight{" "}
        {progress.stars.length === 1 ? "star" : "stars"}.
      </p>
      {ranksOf(progress).length > 0 && <p>Your rank: <strong>{ranksOf(progress).at(-1)}</strong>.</p>}
      <h2>Your clues</h2>
      {found.length ? (
        <ul className="clue-list">
          {found.map(({ lesson, clue }) => (
            <li key={lesson.id}><ClueCard code={lesson.code} text={"text" in clue ? clue.text : ""} /></li>
          ))}
        </ul>
      ) : (
        <p>No clues yet. You earn one at the end of each lesson. <a href="#/lesson/a1">Start with lesson A1</a>.</p>
      )}
      {written.length > 0 && (
        <>
          <h2>In your own words</h2>
          <dl className="glossary">
            {written.map((w) => (
              <div key={w.id}><dt>{w.ask}</dt><dd>{w.text}</dd></div>
            ))}
          </dl>
        </>
      )}
      <h2>Keep your progress safe</h2>
      <p>Everything is saved in this browser only. Clearing the browser erases it, so save a backup now and then. The file also moves your progress to another device.</p>
      <div className="button-row">
        <button type="button" className="action" onClick={download}>Save a backup file</button>
        <label className="action file">Load a backup file<input type="file" accept="application/json,.json" onChange={restore} /></label>
      </div>
      <p role="status">{message}</p>
      <div className="button-row">
        {erasing ? (
          <>
            <button type="button" className="action" onClick={() => { save.replace(empty); setErasing(false); setMessage("Your progress was erased."); }}>Yes, erase everything</button>
            <button type="button" className="plain-button" onClick={() => setErasing(false)}>Keep it</button>
          </>
        ) : (
          <button type="button" className="plain-button" onClick={() => setErasing(true)}>Erase my progress</button>
        )}
      </div>
    </div>
  );
}
