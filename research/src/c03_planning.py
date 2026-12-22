# %% [markdown]
# # Case 3, research level: a plan that can fail
#
# **Simulated data, then real data.** You write the analysis before you see the result, prove on simulated data that it can work, and only then open the recording.
#
# **Before you start:** Case 3 of the course, and support unit 1.
#
# **By the end, you can**
# 1. turn a question into a hypothesis with a number, a test, and a rule for each outcome
# 2. measure how much freedom in the analysis inflates false alarms
# 3. test your whole pipeline on data where you know the truth
# 4. run a locked plan on held-out mice
#
# **Data:** Steinmetz et al. (2019), [DANDI 000017](https://dandiarchive.org/dandiset/000017), CC BY 4.0.

# %%
from pathlib import Path
from urllib.request import urlretrieve

import matplotlib.pyplot as plt
import numpy as np
from scipy import stats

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
# ## 1. The cost of flexibility
#
# You have two groups with no difference. You may test the mean or the median, drop outliers or not, take the early or the late window, or both. Each choice sounds reasonable. If you try all, and report the best, what is your real rate of false alarms?
#
# **Derive the limit.** If $k$ tests were independent, the chance of at least one false alarm would be $1 - 0.95^k$. Real choices are correlated, so the truth lies between 5% and that limit. Only a simulation tells you where.

# %%
def all_analyses(a, b):
    """a and b are subjects x 2 windows. Returns the p-value of every analysis that somebody might try."""
    out = []
    for x0, y0 in ((a[:, 0], b[:, 0]), (a[:, 1], b[:, 1]), (a.mean(1), b.mean(1))):  # early window, late window, both
        for drop in (False, True):
            x, y = x0, y0
            if drop:
                x, y = (z[np.abs(z - np.median(z)) < 2 * z.std()] for z in (x, y))
            # GAP: append the p-values of a t-test and of a Mann-Whitney test between x and y
            out.append(stats.ttest_ind(x, y).pvalue)
            out.append(stats.mannwhitneyu(x, y).pvalue)
            # END
    return np.array(out)


rng = np.random.default_rng(0)
ps = np.array([all_analyses(rng.normal(size=(15, 2)), rng.normal(size=(15, 2))) for _ in range(1500)])
print(f"Simulated data. One analysis chosen before: {np.mean(ps[:, 0] < 0.05):.1%} false alarms")
# GAP: store the share of experiments in which the best of all analyses gives p < 0.05 in best
best = np.mean(ps.min(1) < 0.05)
# END
print(f"the best of {ps.shape[1]} analyses: {best:.1%}  (limit for independent tests: {1 - 0.95 ** ps.shape[1]:.0%})")
assert 0.1 < best < 1 - 0.95 ** ps.shape[1]

# %% [markdown]
# Nobody in this story lied. Each choice had a reason. That is why a plan must be written *before* the data are seen.
#
# ## 2. The plan
#
# > **Question.** Does the primary visual cortex (`VISp`) answer the picture on the opposite side more than the one on its own side?
# >
# > **Why we expect it.** Signals from each half of the visual field cross to the other half of the brain. The recordings were made in the left hemisphere, so a picture on the *right* should drive the cells.
# >
# > **Measure.** For each cell: spikes from 0.05 to 0.25 s, minus spikes from −0.2 to 0 s. Average over trials with only a right picture, and over trials with only a left one. Divide by the cell's spread over all trials.
# >
# > **Unit.** The mouse. Average over cells within a session, then over sessions within a mouse.
# >
# > **Test.** A one-sample t-test on (right − left), one number for each mouse.
# >
# > **Rules.** p < 0.05 and above 0: the hypothesis holds. p < 0.05 and below 0: it is false. Otherwise: **we can't tell**.
# >
# > **Excluded.** Sessions with fewer than 10 `VISp` cells, or fewer than 10 trials of either kind.
#
# **Your task:** find one weak point of this plan before you go on. For example, what does it leave open about the choice of the mouse?

# %%
def one_session(before, after, area, left, right, wanted="VISp"):
    """The measure in the plan for one session, or None if the session is excluded."""
    only_right, only_left = (right > 0) & (left == 0), (left > 0) & (right == 0)
    cells = area == wanted
    if cells.sum() < 10 or min(only_right.sum(), only_left.sum()) < 10:
        return None
    # GAP: work out the measure from the plan: the change of each cell, its two means, their difference divided by the spread, and the mean over cells
    change = after[cells].astype(float) - before[cells]
    spread = change.std(1) + 1e-9
    return np.mean((change[:, only_right].mean(1) - change[:, only_left].mean(1)) / spread)
    # END


def by_mouse(sessions, wanted="VISp"):
    """sessions: a list of (mouse, before, after, area, left, right). Returns one number for each mouse."""
    values = {}
    for mouse, *rest in sessions:
        v = one_session(*rest, wanted)
        if v is not None:
            values.setdefault(mouse, []).append(v)
    return {m: float(np.mean(v)) for m, v in values.items()}


# %% [markdown]
# ## 3. Test the pipeline where you know the truth
#
# Simulate the whole experiment, with an effect that you set. A pipeline that finds an effect of 0 is broken. So is one that misses a large effect.

# %%
def fake_experiment(effect, mice=5, seed=0):
    """effect: extra spikes for a right picture, in the mean cell."""
    rng = np.random.default_rng(seed)
    out = []
    for m in range(mice):
        personal = effect + rng.normal(0, 0.1)
        for _ in range(2):
            T, cells = 200, 30
            left, right = (rng.choice([0, 0.25, 0.5, 1], T) for _ in range(2))
            base = rng.gamma(1, 0.8, cells)[:, None]
            before = rng.poisson(np.repeat(base, T, 1))
            # GAP: draw the spikes after the pictures. The mean is base + 0.2 for any picture, + personal for a right one. Keep it above 0 with np.maximum(..., 0)
            after = rng.poisson(np.maximum(base + 0.2 * ((left > 0) | (right > 0)) + personal * (right > 0), 0))
            # END
            out.append((f"mouse {m}", before, after, np.full(cells, "VISp"), left, right))
    return out


def p_value(sessions):
    return stats.ttest_1samp(list(by_mouse(sessions).values()), 0).pvalue


for effect in (0.0, 0.1, 0.2, 0.4):
    found = np.mean([p_value(fake_experiment(effect, seed=s)) < 0.05 for s in range(150)])
    print(f"Simulated data. Effect {effect}: found in {found:.0%} of experiments")
    if effect == 0:
        assert found < 0.12, "With no effect, the plan should seldom find one."

# %% [markdown]
# Now you know what a "no" would be worth. If an effect of 0.1 is found only in a small part of the experiments, then a negative result says little about small effects.
#
# ## 4. Open the data, once
#
# The plan is locked. Trials come from `choices.csv`, and spikes from `counts.npz`.

# %%
import pandas as pd

trials, counts = pd.read_csv(fetch("choices.csv")), np.load(fetch("counts.npz"))
sessions = []
for name, t in trials.groupby("session"):
    t = t.sort_values("trial")
    sessions.append((t.mouse.iloc[0], counts[f"{name}|before"], counts[f"{name}|after"], counts[f"{name}|area"], t.left.values, t.right.values))
result = by_mouse(sessions)
x = np.array(list(result.values()))
print("Real data:", {m: round(v, 3) for m, v in result.items()})
print(f"mean {x.mean():.3f}, {np.sum(x > 0)} of {len(x)} mice above 0, p = {stats.ttest_1samp(x, 0).pvalue:.3f}")

# %% [markdown]
# Apply the rule from the plan, word for word. Write the sentence before you read on.
#
# ## 5. Defend it
#
# Now you may explore, as long as you **call it exploration**. Two attacks:
#
# **Does the measure find effects where there should be none?** Swap the labels "left" and "right" on random trials within each session, and run the whole plan again.

# %%
rng = np.random.default_rng(1)
null = []
for _ in range(100):
    swapped = []
    for mouse, b, a, area, left, right in sessions:
        # GAP: on a random half of the trials, exchange left and right, and append the session to swapped
        flip = rng.random(len(left)) < 0.5
        swapped.append((mouse, b, a, area, np.where(flip, right, left), np.where(flip, left, right)))
        # END
    null.append(np.mean(list(by_mouse(swapped).values())))
print(f"observed {x.mean():.3f}, swapped labels {np.mean(null):.3f}, from {min(null):.3f} to {max(null):.3f}")
assert abs(np.mean(null)) < 0.05

# %% [markdown]
# **Is it special to this area?** Exploration: the same measure in other areas.

# %%
for a in ("VISp", "VISam", "MOs", "CA1", "SUB", "LP"):
    v = np.array(list(by_mouse(sessions, a).values()))
    if len(v) > 2:
        print(f"{a:6} {len(v)} mice, mean {v.mean():+.3f}, p = {stats.ttest_1samp(v, 0).pvalue:.3f} (exploration, not corrected)")

# %% [markdown]
# ## Your turn: write it up
#
# 1. Report the planned result in three sentences: the estimate, the test, and the number of mice, *including* what you couldn't conclude.
# 2. Pick one result from the exploration, and write a new plan that could confirm it in other animals.
# 3. Read one [Registered Report](https://www.cos.io/initiatives/registered-reports). Which of its rules would have changed your plan?
