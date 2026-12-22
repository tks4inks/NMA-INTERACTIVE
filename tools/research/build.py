"""Turns research/src/*.py into notebooks: one with gaps for the learner, and one with solutions.

python tools/research/build.py              build all
python tools/research/build.py c08 --run    build one, and run its solution from start to end

A source is a Python file. "# %% [markdown]" starts a text cell and "# %%" a code cell. Between "# GAP: what to do" and "# END",
the learner's version has the instruction and an error in place of the code.
"""

import re
import sys
from pathlib import Path

import nbformat
from nbformat.v4 import new_code_cell, new_markdown_cell, new_notebook

ROOT = Path(__file__).resolve().parents[2] / "research"
GAP = re.compile(r"^( *)# GAP: (.*?)\n(.*?)^ *# END\n?", re.S | re.M)


def cells(source, solved):
    for i, block in enumerate(re.split(r"^# %%", source, flags=re.M)[1:]):
        head, _, body = block.partition("\n")
        if "[markdown]" in head:
            cell = new_markdown_cell("\n".join(re.sub("^# ?", "", line) for line in body.strip().split("\n")))
        else:
            fill = (lambda m: m[3]) if solved else (lambda m: f'{m[1]}# YOUR CODE: {m[2]}\n{m[1]}raise NotImplementedError("Write this part, then delete this line")\n')
            cell = new_code_cell(GAP.sub(fill, body.strip() + "\n").strip())
            compile(cell.source, f"cell {i}", "exec")  # a gap in the middle of an expression would break the learner's version
        cell["id"] = f"cell-{i}"
        yield cell


def build(path, run):
    source = path.read_text()
    for solved in (False, True):
        nb = new_notebook(cells=list(cells(source, solved)))
        nb.metadata = {"kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"}, "language_info": {"name": "python"}}
        out = ROOT / "notebooks" / f"{path.stem}{'_solution' if solved else ''}.ipynb"
        if solved and run:
            from nbclient import NotebookClient

            NotebookClient(nb, timeout=900, resources={"metadata": {"path": str(ROOT / "notebooks")}}).execute()
            for cell in nb.cells:
                cell.metadata.pop("execution", None)
                for o in cell.get("outputs", []):
                    if o.output_type == "stream":
                        print(f"[{cell.id}] {o.text}", end="")
        elif solved and out.exists():  # keep the results of the last run where the code is the same
            old = {c.id: c for c in nbformat.read(out, 4).cells}
            for cell in nb.cells:
                if cell.cell_type == "code" and cell.id in old and old[cell.id].source == cell.source:
                    cell.outputs, cell.execution_count = old[cell.id].outputs, old[cell.id].execution_count
        nbformat.write(nb, out)
    print("built", path.stem)


if __name__ == "__main__":
    names = [a for a in sys.argv[1:] if not a.startswith("-")]
    for path in sorted((ROOT / "src").glob("*.py")):
        if not names or path.stem.split("_")[0] in names:
            build(path, "--run" in sys.argv)
