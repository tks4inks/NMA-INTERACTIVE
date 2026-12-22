# %% [markdown]
# # Finale, research level: reproduce, then ask something new
#
# **Real data:** 39 sessions, 10 mice. This is a small research project from start to end. There are fewer gaps to fill here, and more decisions to take.
#
# **Before you start:** Cases 3, 8 and 15 at research level, and all three support units.
#
# **By the end, you will have**
# 1. reproduced published numbers from the raw trials, and explained any difference
# 2. asked a new question with a locked plan
# 3. survived a trap that has caught many published studies
# 4. a results paragraph, a figure, and code that others can run
#
# **Data:** Steinmetz et al. (2019), *Nature* 576, 266-273, from [DANDI 000017](https://dandiarchive.org/dandiset/000017), CC BY 4.0. Read the [paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC6913580) first, with the table from support unit 3.

# %%
import warnings
from pathlib import Path
from urllib.request import urlretrieve

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from scipy import stats

warnings.filterwarnings("ignore", category=FutureWarning)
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


trials, counts = pd.read_csv(fetch("choices.csv")), np.load(fetch("counts.npz"))
print(f"{len(trials)} trials, {trials.session.nunique()} sessions, {trials.mouse.nunique()} mice, {sum(len(counts[k]) for k in counts.files if k.endswith('area')):,} cells")

# %% [markdown]
# ## Part 1. Reproduce
#
# The paper reports for its behaviour (mean ± standard deviation over the 39 sessions, Figure 1):
#
# - one picture at full contrast, none on the other side: **1.7 ± 2.5% incorrect** turns and **10.1 ± 8.3% misses** (no turn)
# - one picture at low contrast: **29.8 ± 19.8% misses**
#
# Get these numbers from the trials. You will have to decide what the paper means by "low", and which trials it left out. **Try the choices, and report which one fits**, and that you tried.

# %%
def behaviour(t, contrast):
    """Percent incorrect and percent missed in each session, for a single picture of this contrast."""
    # GAP: select trials with one picture of this contrast and none on the other side. For each session, return the percent with a turn to the wrong side, and the percent without a turn
    single = t[((t.left == contrast) & (t.right == 0)) | ((t.right == contrast) & (t.left == 0))]
    side = np.sign(single.right - single.left)
    wrong = ((single.choice != 0) & (single.choice != side)).groupby(single.session).mean() * 100
    miss = (single.choice == 0).groupby(single.session).mean() * 100
    return wrong, miss
    # END


for name, t in {"all trials": trials, "included trials": trials[trials.included == 1]}.items():
    (w1, m1), (_, m2) = behaviour(t, 1.0), behaviour(t, 0.25)
    print(f"{name:16} n = {len(t):5}: high contrast {w1.mean():.1f} ± {w1.std():.1f}% incorrect, {m1.mean():.1f} ± {m1.std():.1f}% missed. Low contrast {m2.mean():.1f} ± {m2.std():.1f}% missed")
print("the paper        n =  9538: high contrast 1.7 ± 2.5% incorrect, 10.1 ± 8.3% missed. Low contrast 29.8 ± 19.8% missed")

# %% [markdown]
# Write one sentence: which selection matches, and what difference remains? "Reproduced" means that you got the same number from the same data. "Replicated" would mean the same finding in *new* animals. Nobody can do that here.
#
# ## Part 2. A new question, and a locked plan
#
# Look around in the data first if you like, but in **one mouse only**. The others stay sealed until the plan is written. Here is an example. Replace it with your own question once you have worked through it.
#
# > **Question.** Can you tell from the activity *before* the pictures appear whether the mouse will miss the trial?
# >
# > **Why.** The paper describes a brain-wide state of engagement that precedes the pictures. If it holds, the last 200 ms before the pictures should predict misses.
# >
# > **Trials.** Included trials with at least one picture. Sessions with at least 15 misses and 15 turns.
# >
# > **Measure.** Area under the ROC curve (AUC) of a penalised linear decoder on the spikes from −0.2 to 0 s, tested on whole blocks of time. 0.5 is chance.
# >
# > **Unit and test.** The mouse. A one-sample t-test of the mean AUC of each mouse against chance.
# >
# > **Rules.** Above chance with p < 0.05: yes. Otherwise: we can't tell.

# %%
def auc(score, label):
    """The chance that a random miss gets a higher score than a random turn."""
    # GAP: compute it from ranks. (sum of the ranks of the positives - n1 (n1 + 1) / 2) / (n1 n0), with stats.rankdata
    r, n1 = stats.rankdata(score), label.sum()
    return (r[label].sum() - n1 * (n1 + 1) / 2) / (n1 * (len(label) - n1))
    # END


rng = np.random.default_rng(0)
assert auc(np.arange(6), np.array([0, 0, 0, 1, 1, 1], bool)) == 1 and abs(auc(rng.random(20000), rng.random(20000) < 0.3) - 0.5) < 0.02


def block_scores(X, labels, lam=1000.0, k=5):
    """Held-out scores of a ridge decoder, tested on k blocks of neighbouring trials. labels is trials x versions, so that many versions are fitted at once."""
    fold = np.arange(len(X)) * k // len(X)
    out = np.empty(labels.shape)
    for f in range(k):
        test = fold == f
        mean, spread = X[~test].mean(0), X[~test].std(0) + 1e-3
        A, B = (X[~test] - mean) / spread, (X[test] - mean) / spread
        # GAP: ridge regression of the centred labels on A, using the trials x trials form: weights = A' (A A' + lam I)^-1 y. Store the predictions for the test trials in out[test]. Don't scale the predictions within a block: why would that change the question?
        y = labels[~test] - labels[~test].mean(0)
        out[test] = B @ (A.T @ np.linalg.solve(A @ A.T + lam * np.eye(len(A)), y)) + labels[~test].mean(0)
        # Scaling within each test block would remove slow changes between blocks, which may be part of the state we ask about
        # END
    return out


def prepare(session):
    """Activity before the pictures (trials x cells) and misses, or None if the plan excludes the session."""
    t = trials[trials.session == session].sort_values("trial")
    use = ((t.included == 1) & ((t.left > 0) | (t.right > 0))).values
    miss = (t.choice.values == 0)[use]
    if min(miss.sum(), (~miss).sum()) < 15:
        return None
    X = np.sqrt(counts[f"{session}|before"][:, use].T.astype(float))
    return X[:, X.mean(0) > 0.05], miss


data = {s: prepare(s) for s in sorted(trials.session.unique())}
data = {s: v for s, v in data.items() if v is not None}
print(f"{len(data)} sessions of {len({s.split('_')[0] for s in data})} mice meet the rules")

# %% [markdown]
# ### Run the plan, once

# %%
def by_mouse(values):
    """Mean of the sessions of each mouse. values: session -> number."""
    v = pd.Series(values)
    return v.groupby(v.index.str.split("_").str[0]).mean()


real = {s: auc(block_scores(X, miss[:, None].astype(float))[:, 0], miss) for s, (X, miss) in data.items()}
mice = by_mouse(real)
print(mice.round(3).to_dict())
print(f"mean AUC {mice.mean():.3f}, {np.sum(mice > 0.5)} of {len(mice)} mice above 0.5, p = {stats.ttest_1samp(mice, 0.5).pvalue:.4f}")

# %% [markdown]
# Apply the rule, and write down your conclusion **before you go on**.
#
# ## Part 3. The trap
#
# Two things that both change slowly will *often* be related, by accident. Misses come in runs, for example late in a session when the mouse has had enough water. Neural activity drifts, for example because the probe settles. Then "activity predicts misses" can come out even if the two have nothing to do with each other. The standard test assumes independent trials, and is badly wrong here.
#
# **The control must keep the slowness of both signals.** Shift the misses in time against the activity, by a large random number of trials, with the end joined to the start. Each signal stays as slow as it was, and only their true alignment is lost.

# %%
def shifted_null(X, miss, rng, shifts=100):
    """AUCs after shifting the misses in time by at least 20 trials."""
    n = len(miss)
    # GAP: make a matrix of trials x shifts, whose columns are miss rolled (np.roll) by random amounts from 20 to n - 20. Get the scores of all columns at once, and return the AUC of each column
    moved = np.column_stack([np.roll(miss, k) for k in rng.integers(20, n - 20, shifts)])
    scores = block_scores(X, moved.astype(float))
    return np.array([auc(scores[:, k], moved[:, k]) for k in range(shifts)])
    # END


rng = np.random.default_rng(1)
null = {s: shifted_null(X, miss, rng) for s, (X, miss) in data.items()}
excess = by_mouse({s: real[s] - null[s].mean() for s in data})
beaten = np.array([(1 + np.sum(null[s] >= real[s])) / (1 + len(null[s])) for s in data])
print(f"mean AUC of shifted misses: {np.mean([v.mean() for v in null.values()]):.3f}, spread between shifts {np.mean([v.std() for v in null.values()]):.3f}")
print(f"sessions with p < 0.05 against their own shifts: {np.sum(beaten < 0.05)} of {len(beaten)} (by luck about {0.05 * len(beaten):.1f})")
print(f"real minus shifted, for each mouse: {excess.round(3).to_dict()}")
print(f"mean {excess.mean():+.3f}, p = {stats.ttest_1samp(excess, 0).pvalue:.4f}")

fig, ax = plt.subplots(figsize=(8, 3.4))
for k, s in enumerate(sorted(data, key=lambda s: real[s])):
    ax.plot([k, k], np.percentile(null[s], [2.5, 97.5]), color="0.8", lw=5), ax.plot(k, real[s], "k.")
ax.axhline(0.5, color="k", ls=":"), ax.set_xlabel("session, sorted"), ax.set_ylabel("AUC"), ax.set_title("Real data. Grey: 95% of the shifted misses"), plt.show()

# %% [markdown]
# The shifted misses give a little **less** than 0.5. That comes from testing on blocks: if a block holds many misses, the training trials hold fewer, so the decoder expects too few there. A plain test against 0.5 doesn't know this. The shifted data show the true zero.
#
# Compare the two tests. How far do single sessions stray from 0.5 when the alignment is destroyed? How many "significant" sessions would you have reported with a test that shuffles single trials?
#
# This problem is discussed as *nonsense correlations* by Harris (2020), bioRxiv 2020.11.29.402719. Its author is one of the authors of this dataset.
#
# ## Part 4. Try to break what is left

# %%
# Attack 1: is it only the clock? Predict misses from the trial number alone
clock = by_mouse({s: auc(block_scores(np.column_stack([np.arange(len(m)), np.arange(len(m)) ** 2]).astype(float), m[:, None].astype(float), lam=1.0)[:, 0], m) for s, (X, m) in data.items()})
print(f"from the trial number alone: mean AUC {clock.mean():.3f}")

# Attack 2: is it only what happened on the last trial?
# GAP: the score of each trial is 1 if the trial before was a miss, else 0. This needs no fitting. Take the auc for each session, average by mouse as above, and store it in last
last = by_mouse({s: auc(np.r_[0, m[:-1]].astype(float), m) for s, (X, m) in data.items()})
# END
print(f"from the last trial alone:   mean AUC {last.mean():.3f}")
print(f"from the activity:           mean AUC {mice.mean():.3f}")

# %% [markdown]
# If the last trial alone predicts misses, then the *state* lasts for several trials. Activity that reflects this state would be a real finding, but not a sign that the brain decides anew before each trial. Say which of the two your data support.
#
# ## Part 5. Your own project
#
# Now replace the example. Some questions that these files can answer:
#
# - Do areas differ in how early they carry the choice? (`session_*.npz`, two sessions, so describe and don't generalise)
# - Is activity after the pictures weaker on trials that the mouse then misses, for the same pictures?
# - Do mice become slower after an error? (`choices.csv`, all mice)
# - Does the choice signal of Case 8 beat same-picture shuffles in all 39 sessions?
#
# **Hand in**, to yourself or better to somebody else:
#
# 1. The plan, with the date, written before the sealed mice were opened. Keep it in Git.
# 2. One figure that shows every mouse.
# 3. A results paragraph that passes `review` from support unit 3.
# 4. A paragraph that starts with "This does not show that ...".
# 5. A repository that makes the figure with one command, tested by somebody who isn't you.
#
# **Judge it with these questions.** Could the result have come out the other way? Is the unit the mouse? Does the control keep everything except the claim? Would you bet your own money on a replication in ten new mice?
#
# With real recordings, "we can't tell" is a respectable result. If you got there honestly, you have done what this course set out to teach.
