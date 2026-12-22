import { useState } from "react";
import { Slider } from "../../components/Slider";
import { MissionFrame } from "../MissionFrame";
import type { LabProps } from "../registry";
import { average, codeFor, cuts, fits, requests, table, type Cut } from "./sim";

export function RowsAndColumns({ report }: LabProps) {
  const [cut, setCut] = useState<Cut>("One box");
  const [row, setRow] = useState(0);
  const [column, setColumn] = useState(0);
  const lit = (r: number, c: number) => (cut === "Whole column" || r === row) && (cut === "Whole row" || c === column);
  return (
    <MissionFrame missions={requests} report={report} button="Check the answer" after="All three are done. Try the other rows and columns."
      right={(m) => fits(m.want, cut, row, column)}>
      <table className="grid-table">
        <caption className="sr-only">Spikes for three neurons over four tries</caption>
        <thead><tr><td />{table[0]!.map((_, c) => <th key={c} scope="col">Try {c}</th>)}</tr></thead>
        <tbody>
          {table.map((cells, r) => (
            <tr key={r}><th scope="row">Neuron {r}</th>{cells.map((v, c) => <td key={c} className={lit(r, c) ? "lit" : undefined}>{v}</td>)}</tr>
          ))}
        </tbody>
      </table>
      <div className="button-row" role="group" aria-label="What to take">
        {cuts.map((c) => <button key={c} type="button" className="action" aria-pressed={c === cut} onClick={() => setCut(c)}>{c}</button>)}
      </div>
      <Slider label="Row" value={row} max={2} text={cut === "Whole column" ? "all rows" : String(row)} disabled={cut === "Whole column"} onChange={setRow} />
      <Slider label="Column" value={column} max={3} text={cut === "Whole row" ? "all columns" : String(column)} disabled={cut === "Whole row"} onChange={setColumn} />
      <p className="formula" aria-live="polite">{codeFor(cut, row, column)} is {average(cut, row, column)}</p>
    </MissionFrame>
  );
}
