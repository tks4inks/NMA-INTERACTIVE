import { useState } from "react";
import { allClues, openTrack } from "../engine/lessons";
import { seeded, shuffle } from "../engine/random";
import { save, useProgress } from "../progress/store";

export function BoardPage({ letter }: { letter: string }) {
  const { progress } = useProgress();
  const { board, investigations } = openTrack(letter)!;
  const [filled, setFilled] = useState<Record<string, string>>({});
  const [active, setActive] = useState(board.blanks[0]!.id);
  const [reply, setReply] = useState("");

  const own = allClues.filter((c) => c.lesson.track === board.track).map(({ clue }) => ({ id: "clueId" in clue ? clue.clueId : "", text: "text" in clue ? clue.text : "" }));
  const missing = investigations.filter((l) => !l.beats.some((b) => b.kind === "clue" && progress.clues.includes(b.clueId)));
  const [cards] = useState(() => shuffle(seeded(11), [...own, ...board.decoys]));
  const textOf = (id?: string) => cards.find((c) => c.id === id)?.text;
  const solved = progress.boards.includes(board.track);

  if (missing.length)
    return (
      <div className="prose">
        <h1>The board is not full yet</h1>
        <p>You need every clue from this track. These lessons still have one for you:</p>
        <ul>
          {missing.map((l) => (
            <li key={l.id}>
              <a href={`#/lesson/${l.code.toLowerCase()}`}>{l.code}. {l.title}</a>
            </li>
          ))}
        </ul>
      </div>
    );

  function place(card: string) {
    const next = { ...filled, [active]: card };
    // A card can answer only one question, so take it back from anywhere else.
    for (const b of board.blanks) if (b.id !== active && next[b.id] === card) delete next[b.id];
    setFilled(next);
    setReply("");
    const empty = board.blanks.find((b) => !next[b.id]);
    if (empty) setActive(empty.id);
  }

  function check() {
    const off = board.blanks.filter((b) => filled[b.id] !== b.answer);
    if (!off.length) {
      setReply("");
      save.board(board.track);
      return;
    }
    setActive(off[0]!.id);
    setReply(`${off.length} of ${board.blanks.length} need another look. Start with "${off[0]!.prompt}" ${off[0]!.ask}`);
  }
  const full = board.blanks.every((b) => filled[b.id]);

  return (
    <div className="board-page">
      <header className="lesson-head">
        <p className="kicker"><a href="#/">Track {board.track}</a> · Clue board</p>
        <h1>{board.title}</h1>
      </header>
      {solved ? (
        <div className="stack">
          <ul className="solved">
            {board.blanks.map((b) => (
              <li key={b.id}><strong>{b.prompt}</strong> {textOf(b.answer)}</li>
            ))}
          </ul>
          <p className="story" role="status">{board.solved}</p>
          <a className="primary" href={`#/track/${letter.toLowerCase()}/checkpoint`}>Go to Checkpoint {letter}</a>
        </div>
      ) : (
        <>
          <p className="story">{board.intro}</p>
          <div className="board">
            <ol className="blanks" aria-label="Report">
              {board.blanks.map((b) => (
                <li key={b.id}>
                  <button type="button" aria-pressed={active === b.id} onClick={() => setActive(b.id)}>
                    <strong>{b.prompt}</strong>
                    <span>{textOf(filled[b.id]) ?? "Choose a card"}</span>
                  </button>
                </li>
              ))}
            </ol>
            <ul className="cards" aria-label="Cards">
              {cards.map((c) => (
                <li key={c.id}>
                  <button type="button" className={Object.values(filled).includes(c.id) ? "used" : undefined} onClick={() => place(c.id)}>{c.text}</button>
                </li>
              ))}
            </ul>
          </div>
          <p className="reply" aria-live="polite">{reply}</p>
          <div className="lesson-foot">
            <button type="button" className="primary" aria-disabled={!full} onClick={() => full && check()}>Check the report</button>
            {!full && <p className="quiet">Pick a question, then pick its card.</p>}
          </div>
        </>
      )}
    </div>
  );
}
