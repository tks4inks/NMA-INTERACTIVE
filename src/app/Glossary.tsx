import { useState } from "react";
import { glossary } from "../../content/glossary";

export function Glossary() {
  const [search, setSearch] = useState("");
  const wanted = search.trim().toLowerCase();
  const found = Object.entries(glossary)
    .filter(([term, meaning]) => `${term} ${meaning}`.toLowerCase().includes(wanted))
    .sort(([a], [b]) => a.toLowerCase().localeCompare(b.toLowerCase()));
  return (
    <div className="prose">
      <h1>Glossary</h1>
      <p>Every technical word in the open lessons, in plain English.</p>
      <label className="search">
        Search
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
      </label>
      <p role="status" className="quiet">{found.length} {found.length === 1 ? "word" : "words"}</p>
      <dl className="glossary">
        {found.map(([term, meaning]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{meaning}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
