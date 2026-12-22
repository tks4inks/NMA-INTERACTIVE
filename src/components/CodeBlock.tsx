/** Python to read, not to edit. */
export function CodeBlock({ code }: { code: string }) {
  return (
    <pre className="code-block" tabIndex={0} role="group" aria-label="Python code">
      <code>{code.trimEnd()}</code>
    </pre>
  );
}
