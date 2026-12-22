type Shown = { key: string; text: string };

/** Answer buttons. Each press counts as one answer, so moving with the keyboard never answers by accident. */
export function Options(props: { options: Shown[]; chosen?: string; onChoose: (key: string) => void; label: string; locked?: boolean }) {
  return (
    <ul className="options" aria-label={props.label}>
      {props.options.map((o) => (
        <li key={o.key}>
          <button type="button" aria-pressed={props.chosen === o.key} disabled={props.locked && props.chosen !== o.key} onClick={() => props.onChoose(o.key)}>
            {o.text}
          </button>
        </li>
      ))}
    </ul>
  );
}
