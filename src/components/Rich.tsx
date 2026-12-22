import { Fragment, useId } from "react";
import { define } from "../../content/glossary";

/** Shows text whose [[marked words]] open their glossary entry. */
export function Rich({ text }: { text: string }) {
  return text.split(/\[\[([^[\],]+)\]\]/).map((part, i) => (i % 2 ? <Term key={i} word={part} /> : <Fragment key={i}>{part}</Fragment>));
}

function Term({ word }: { word: string }) {
  const id = useId();
  const entry = define(word);
  if (!entry) return word;
  return (
    <>
      <button type="button" className="term" popoverTarget={id}>
        {word}
      </button>
      <span popover="auto" id={id} className="term-card" role="note">
        <strong>{entry.term}</strong> {entry.meaning}
      </span>
    </>
  );
}
