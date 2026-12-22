# %% [markdown]
# # Support unit 2: code that other people can trust
#
# **Real data.** Much published code can't be run by anyone else, and some of it has errors that changed the result. You will turn a messy analysis into one that others can check, run and build on.
#
# **By the end, you can**
# 1. split an analysis into small functions, and test them on cases where you know the answer
# 2. make every number in a paper repeatable
# 3. keep the history of your work with Git, and share it with a permanent address
# 4. find three kinds of silent error
#
# **Data:** Steinmetz et al. (2019), [DANDI 000017](https://dandiarchive.org/dandiset/000017), CC BY 4.0.

# %%
import hashlib
import importlib.metadata
import json
import platform
import subprocess
import sys
import tempfile
from pathlib import Path
from urllib.request import urlretrieve

import numpy as np
import pandas as pd

np.set_printoptions(legacy="1.25")  # prints 0.5 and not np.float64(0.5)
DATA = "https://raw.githubusercontent.com/tks4inks/nma-interactive/main/research/data/"


def fetch(name):
    """Path of a data file. Downloads it the first time."""
    local = Path("../data") / name
    if local.exists():
        return local
    if not Path(name).exists():
        urlretrieve(DATA + name, name)
    return Path(name)


# %% [markdown]
# ## 1. An analysis with three silent errors
#
# This code runs without complaint, and prints a sensible number: the share of correct turns on hard trials. It has **three mistakes**. Find them before you read on. The columns are explained in the [data notes](https://github.com/tks4inks/nma-interactive/blob/main/research/data/README.md).

# %%
t = pd.read_csv(fetch("choices.csv"))
hard = t[t.right - t.left < 0.5]
correct = (hard.right > hard.left) == (hard.choice > 0)
print(f"share correct: {correct.mean():.3f}")

# %% [markdown]
# <details><summary>The three mistakes</summary>
#
# 1. `right - left < 0.5` lacks the absolute value. All trials with a stronger left picture pass, also the easiest ones.
# 2. Trials with equal pictures have no correct side, but they are counted: `right > left` is False there, so any choice that isn't "right" counts as correct.
# 3. Trials without a turn have `choice == 0`, so they count as "left".
#
# There is also a judgement: trials with `included == 0` were kept.
# </details>
#
# None of these gives an error message. **Code that runs isn't code that is right.** So write small functions, and test each on a table so small that you can work out the answer in your head.

# %%
def share_correct(t, hardest=0.25):
    """Share of correct choices among turns, when the pictures differ by more than 0 and at most `hardest`."""
    # GAP: keep included trials with a turn and with 0 < |right - left| <= hardest. Return the share in which the choice has the sign of right - left
    d = t.right - t.left
    use = (t.included == 1) & (t.choice != 0) & (d.abs() > 0) & (d.abs() <= hardest)
    return float((np.sign(d[use]) == t.choice[use]).mean())
    # END


def table(*rows):
    return pd.DataFrame(rows, columns=["included", "left", "right", "choice"])


assert share_correct(table((1, 0, 0.25, 1), (1, 0.25, 0, 1))) == 0.5, "One right and one wrong answer."
assert share_correct(table((1, 0, 0.25, 1), (1, 1.0, 0, 1))) == 1.0, "Easy trials on the left side must be left out too."
assert share_correct(table((1, 0, 0.25, 1), (1, 0.5, 0.5, -1))) == 1.0, "Trials with equal pictures have no correct side."
assert share_correct(table((1, 0, 0.25, 1), (1, 0, 0.25, 0))) == 1.0, "A trial without a turn is not a choice."
assert share_correct(table((1, 0, 0.25, 1), (0, 0, 0.25, -1))) == 1.0, "Excluded trials must be left out."
print(f"share correct, repaired: {share_correct(t):.3f}")

# %% [markdown]
# The repaired number is close to the wrong one. The errors pulled in opposite directions and nearly cancelled. That is luck, and it is why **a plausible number is no evidence of correct code**.
#
# ### Tests without a known answer
#
# On real data, you often don't know the answer, but you know how it must *behave*. Such tests find errors that examples miss.

# %%
mirrored = t.assign(left=t.right, right=t.left, choice=-t.choice)
# GAP: assert that share_correct gives the same value for mirrored, and for t with its rows in random order (t.sample(frac=1, random_state=0))
assert np.isclose(share_correct(mirrored), share_correct(t))
assert np.isclose(share_correct(t.sample(frac=1, random_state=0)), share_correct(t))
# END
print("left and right can be exchanged, and the order of rows doesn't matter")

# %% [markdown]
# ## 2. Make each number repeatable
#
# Chance enters through random numbers, versions and data files. Fix the first, and record the other two next to the result.

# %%
def interval(t, seed, repeats=300):
    """Bootstrap over mice of share_correct. The seed is an argument, so that the caller controls it."""
    # GAP: make a generator from the seed. Resample whole mice, average their share_correct, and return the 2.5 and 97.5 percentiles
    rng = np.random.default_rng(seed)
    each = np.array([share_correct(g) for _, g in t.groupby("mouse")])
    boots = [rng.choice(each, len(each)).mean() for _ in range(repeats)]
    return tuple(float(v) for v in np.percentile(boots, [2.5, 97.5]))
    # END


assert interval(t, 1) == interval(t, 1) and interval(t, 1) != interval(t, 2), "The same seed must give the same interval, and another seed another one."


def fingerprint(path):
    """The first 12 letters of the file's SHA-256. If one byte of the data changes, this changes."""
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()[:12]


low, high = interval(t, seed=1)
record = {
    "result": {"share_correct_hard": round(share_correct(t), 4), "interval": [round(low, 4), round(high, 4)]},
    "seed": 1,
    "data": {"choices.csv": fingerprint(fetch("choices.csv"))},
    "python": platform.python_version(),
    "packages": {p: importlib.metadata.version(p) for p in ("numpy", "pandas")},
}
print(json.dumps(record, indent=1))

# %% [markdown]
# **A subtle trap:** a result that holds with only one seed isn't a result. Report one seed, and check several.
#
# ## 3. A project that others can run
#
# A useful layout:
#
# ```
# my-paper/
#   README.md          what this is, and the ONE command that makes every figure
#   requirements.txt   packages with exact versions
#   LICENSE            without one, nobody may legally reuse your code
#   data/README.md     where the data come from. Raw data are never changed
#   src/analysis.py    functions
#   tests/             the tests
#   make_figures.py    calls the functions, and writes to figures/
# ```
#
# Build a tiny one, and run its tests in a **fresh Python process**. That finds a very common error in notebooks: code that works only because of a variable from a cell you have since deleted.

# %%
folder = Path(tempfile.mkdtemp()) / "my-paper"
(folder / "src").mkdir(parents=True), (folder / "tests").mkdir()
(folder / "src" / "analysis.py").write_text('''"""Functions of the analysis."""
import numpy as np


def fano(counts):
    """Variance over mean of each row. NaN for rows without spikes."""
    counts = np.asarray(counts, float)
    mean = counts.mean(axis=1)
    out = np.full(len(counts), np.nan)
    np.divide(counts.var(axis=1, ddof=1), mean, out=out, where=mean > 0)
    return out
''')
# GAP: write tests/test_analysis.py with three tests of fano: constant counts give 0, a row of zeros gives NaN, and Poisson counts give about 1
(folder / "tests" / "test_analysis.py").write_text('''import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parents[1] / "src"))
from analysis import fano


def test_constant():
    assert fano([[3, 3, 3]])[0] == 0


def test_silent_cell():
    assert np.isnan(fano([[0, 0, 0]])[0])


def test_poisson():
    counts = np.random.default_rng(0).poisson(5, (100, 1000))
    assert abs(fano(counts).mean() - 1) < 0.02
''')
# END
(folder / "requirements.txt").write_text("".join(f"{p}=={importlib.metadata.version(p)}\n" for p in ("numpy", "pandas")))
run_all = "import runpy; m = runpy.run_path('tests/test_analysis.py'); tests = [f for n, f in m.items() if n.startswith('test_')]; [f() for f in tests]; print(len(tests), 'tests passed')"
print(subprocess.run([sys.executable, "-c", run_all], cwd=folder, capture_output=True, text=True, check=True).stdout)

# %% [markdown]
# In a real project, type `pytest`. It finds and runs all tests.
#
# ## 4. History with Git
#
# Git keeps every version, with a reason for each change. A commit answers the question you will ask in half a year: *why is this number different from the one in my old draft?*

# %%
def git(*words):
    who = ["-c", "user.name=Learner", "-c", "user.email=learner@example.org", "-c", "commit.gpgsign=false"]
    return subprocess.run(["git", *who, *words], cwd=folder, capture_output=True, text=True, check=True).stdout


git("init", "-q")
git("add", "."), git("commit", "-q", "-m", "Add the Fano factor, with tests")
text = (folder / "src" / "analysis.py").read_text()
(folder / "src" / "analysis.py").write_text(text.replace("ddof=1", "ddof=0"))  # a change that looks harmless
print(git("diff", "--unified=0"))
# GAP: use git to throw the change away (checkout -- src/analysis.py), then print the log, one line for each commit
git("checkout", "--", "src/analysis.py")
print(git("log", "--oneline"))
# END
assert "ddof=1" in (folder / "src" / "analysis.py").read_text()

# %% [markdown]
# Commit small steps. Say *why*, since the difference already shows what. Never commit passwords or data about people.
#
# ## 5. Share it
#
# For a paper, a GitHub link isn't enough, since it can change or vanish. [Zenodo](https://zenodo.org) stores a copy of a release with a permanent address (DOI). [Springer Nature's policy](https://springernature.com/gp/open-science/code-policy) asks for a statement on where the code can be found, and for a permanent identifier.
#
# ## Your turn: defend it
#
# 1. Take one of your own notebooks. Restart it and run it from top to bottom. What broke?
# 2. Give your project to somebody else, with only the README. Watch without helping, and write down every place where they got stuck.
# 3. Write a "Code and data availability" statement for an analysis with the Steinmetz data.
