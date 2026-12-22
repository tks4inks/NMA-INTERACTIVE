import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { python } from "@codemirror/lang-python";
import { HighlightStyle, indentUnit, syntaxHighlighting } from "@codemirror/language";
import { Compartment, EditorState } from "@codemirror/state";
import { EditorView, keymap, lineNumbers } from "@codemirror/view";
import { tags } from "@lezer/highlight";
import { useEffect, useRef } from "react";

const colours = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.operatorKeyword, tags.definitionKeyword, tags.bool], color: "var(--plum)" },
  { tag: [tags.string, tags.number], color: "var(--teal)" },
  { tag: tags.comment, color: "var(--ink-soft)", fontStyle: "italic" },
]);

type Props = { label: string; value: string; onChange: (text: string) => void; onLine: (line: string) => void; readOnly?: boolean };

/**
 * A small Python editor. Tab is left alone, so the keyboard can always leave. Enter keeps the indentation.
 * It owns its text after the first render. To replace the text, give it a new `key`.
 */
export default function Editor({ label, value, onChange, onLine, readOnly = false }: Props) {
  const place = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView>(null);
  const latest = useRef({ onChange, onLine });
  const lock = useRef(new Compartment());
  useEffect(() => {
    latest.current = { onChange, onLine };
  });

  useEffect(() => {
    const editor = new EditorView({
      parent: place.current!,
      state: EditorState.create({
        doc: value,
        extensions: [
          lineNumbers(),
          history(),
          python(),
          indentUnit.of("    "),
          syntaxHighlighting(colours),
          EditorView.lineWrapping,
          keymap.of([...defaultKeymap, ...historyKeymap]),
          EditorView.contentAttributes.of({ "aria-label": label, autocapitalize: "off", autocorrect: "off", spellcheck: "false" }),
          lock.current.of(EditorState.readOnly.of(readOnly)),
          EditorView.updateListener.of((u) => {
            if (u.docChanged) latest.current.onChange(u.state.doc.toString());
            if (u.selectionSet || u.docChanged) latest.current.onLine(u.state.doc.lineAt(u.state.selection.main.head).text);
          }),
        ],
      }),
    });
    view.current = editor;
    return () => editor.destroy();
    // The editor is created once and then looks after its own text.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    view.current?.dispatch({ effects: lock.current.reconfigure(EditorState.readOnly.of(readOnly)) });
  }, [readOnly]);

  return <div className="editor" ref={place} />;
}
