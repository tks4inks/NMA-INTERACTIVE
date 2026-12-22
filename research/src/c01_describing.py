# %% [markdown]
# # Case 1, research level: describe a real recording
#
# **Real data.** You open a recording of hundreds of cells in several brain areas, decide which cells to trust, and find which areas answer the pictures.
#
# **Before you start:** Case 1 of the course and NumPy arrays with three dimensions.
#
# **By the end, you can**
# 1. check an unfamiliar recording before analysing it
# 2. turn spikes into a smooth rate, and know what smoothing distorts
# 3. measure variability with the Fano factor, and derive what a Poisson process predicts
# 4. compare brain areas without mistaking cells for animals
#
# **Data:** Steinmetz et al. (2019), [DANDI 000017](https://dandiarchive.org/dandiset/000017), CC BY 4.0.

# %%
from pathlib import Path
from urllib.request import urlretrieve

import matplotlib.pyplot as plt
import numpy as np
from scipy import stats
from scipy.ndimage import gaussian_filter1d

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


d = np.load(fetch("session_Lederberg_2017-12-05.npz"))
spikes, area, bin_size = d["spikes"], d["area"], float(d["bin"])
time = d["start"] + bin_size * (np.arange(spikes.shape[2]) + 0.5)
print("cells, trials, time bins:", spikes.shape)
print({str(a): int(np.sum(area == a)) for a in np.unique(area)})

# %% [markdown]
# ## 1. Look before you analyse
#
# Strange cells are common: some hardly fire, some vanish halfway through because the brain moves against the probe. Write three checks. `root` means that a cell couldn't be placed in an area.

# %%
per_trial = spikes.sum(2) / (spikes.shape[2] * bin_size)  # spikes per second, cells x trials
rate = per_trial.mean(1)
half = spikes.shape[1] // 2
# GAP: store the change between the two halves of the session, (second - first) / (second + first), in drift. Add 1e-9 below the line to avoid 0/0
first, second = per_trial[:, :half].mean(1), per_trial[:, half:].mean(1)
drift = (second - first) / (second + first + 1e-9)
# END
print(f"rates: mean {rate.mean():.1f}, median {np.median(rate):.1f}, highest {rate.max():.0f} spikes/s")
print(f"cells below 0.1 spikes/s: {np.sum(rate < 0.1)}.  Cells that change more than threefold between halves: {np.sum(np.abs(drift) > 0.5)}")
keep = (rate > 0.1) & (np.abs(drift) < 0.5) & (area != "root")
print(f"kept {keep.sum()} of {len(keep)} cells")

fig, axes = plt.subplots(1, 2, figsize=(10, 3))
axes[0].hist(np.log10(rate + 0.01), 40), axes[0].set_xlabel("log10 of the rate"), axes[0].set_ylabel("cells")
axes[1].hist(drift, 40), axes[1].set_xlabel("change between halves"), plt.show()
assert np.all(np.abs(drift) <= 1), "The change must lie between -1 and 1."

# %% [markdown]
# Every threshold here is a choice. Write yours down before you see the results, and test at the end whether they matter.
#
# ## 2. The mathematics of variability
#
# If spikes come independently at rate $r(t)$, the count $N$ in a window is Poisson with mean $\mu = \int r\,dt$:
#
# $$P(N=k) = \frac{\mu^k e^{-\mu}}{k!}, \qquad E[N] = \operatorname{Var}[N] = \mu.$$
#
# So the **Fano factor** $F = \operatorname{Var}[N]/E[N]$ is 1. Now let the rate itself change from trial to trial. Use the law of total variance:
#
# $$\operatorname{Var}[N] = E[\operatorname{Var}(N\mid\mu)] + \operatorname{Var}(E[N\mid\mu]) = E[\mu] + \operatorname{Var}[\mu] \;\Rightarrow\; F = 1 + \frac{\operatorname{Var}[\mu]}{E[\mu]}.$$
#
# A Fano factor above 1 is what you would see if the drive to the cell varied between trials. A factor below 1 needs spikes that avoid each other, as a refractory period makes them do.

# %%
def fano(counts):
    """counts is cells x trials. Returns the Fano factor of each cell."""
    # GAP: variance over trials (with ddof=1), divided by the mean
    return counts.var(1, ddof=1) / counts.mean(1)
    # END


rng = np.random.default_rng(0)
assert abs(fano(rng.poisson(4, (200, 500))).mean() - 1) < 0.03, "Poisson counts should give 1."
gain = rng.gamma(4, 1, (200, 500))  # a drive with mean 4 and variance 4
assert abs(fano(rng.poisson(gain)).mean() - 2) < 0.1, "The formula predicts 1 + 4/4 = 2."

windows = {"before": (time > -0.2) & (time < 0), "after": (time > 0.05) & (time < 0.25)}
F = {name: fano(np.where(spikes[keep][:, :, w].sum(2).mean(1, keepdims=True) > 0.2, spikes[keep][:, :, w].sum(2), np.nan)) for name, w in windows.items()}
print({k: f"median {np.nanmedian(v):.2f} over {np.sum(~np.isnan(v))} cells" for k, v in F.items()})

# %% [markdown]
# **A trap:** the trials here have different pictures. Part of the variance after the pictures is a response to them, and not noise. To compare with Poisson, use trials with the same pictures.

# %%
left, right = d["left"], d["right"]
pair, counts_of = np.unique(np.column_stack([left, right]), axis=0, return_counts=True)
common = pair[counts_of.argmax()]
same = (left == common[0]) & (right == common[1])
# GAP: store the Fano factors after the pictures, for trials in `same` only, in F_same. Keep cells with a mean count above 0.2
counts = spikes[keep][:, same][:, :, windows["after"]].sum(2)
F_same = fano(counts[counts.mean(1) > 0.2])
# END
print(f"pictures {common}, {same.sum()} trials: median Fano factor {np.median(F_same):.2f}")

# %% [markdown]
# ## 3. Which areas answer the pictures?
#
# Average over trials, smooth with a Gaussian, and compare with the time before the pictures. Smoothing with a symmetric kernel moves activity **backwards** as well as forwards, so a response can seem to start before its cause.

# %%
def smooth_rate(x, sigma=0.02):
    """x is ... x time. Returns spikes per second, smoothed with a Gaussian of sigma seconds."""
    return gaussian_filter1d(x / bin_size, sigma / bin_size, axis=-1)


side = {"right picture stronger": right > left, "left picture stronger": left > right}
areas = [a for a in np.unique(area[keep]) if np.sum(area[keep] == a) >= 20]
fig, axes = plt.subplots(1, len(areas), figsize=(3.2 * len(areas), 3), sharex=True)
for ax, a in zip(axes, areas):
    for name, trials in side.items():
        mean = spikes[(area == a) & keep][:, trials].mean((0, 1))
        ax.plot(time, smooth_rate(mean), label=name)
    ax.axvline(0, color="k", lw=0.7), ax.set_title(f"{a}, {np.sum((area == a) & keep)} cells"), ax.set_xlabel("s")
axes[0].set_ylabel("spikes/s"), axes[0].legend(fontsize=7), plt.tight_layout(), plt.show()

# %% [markdown]
# ### All sessions: which areas respond, animal by animal?
#
# `counts.npz` has the spikes of every cell in all 39 sessions, before and after the pictures. For each session and area, measure the share of cells that change. Then average within each mouse.

# %%
everything = np.load(fetch("counts.npz"))
sessions = sorted({k.split("|")[0] for k in everything.files})
found = {}
for s in sessions:
    before, after, where = (everything[f"{s}|{k}"] for k in ("before", "after", "area"))
    change = after.astype(float) - before
    z = change.mean(1) / (change.std(1, ddof=1) / np.sqrt(change.shape[1]) + 1e-9)
    # GAP: for each area with 20 cells or more (not "root"), append the share of cells with |z| > 3.3 to found[area][mouse], a dictionary of lists
    for a in np.unique(where):
        if a != "root" and np.sum(where == a) >= 20:
            found.setdefault(str(a), {}).setdefault(s.split("_")[0], []).append(np.mean(np.abs(z[where == a]) > 3.3))
    # END
rows = [(a, [np.mean(v) for v in by_mouse.values()]) for a, by_mouse in found.items() if len(by_mouse) >= 4]
rows.sort(key=lambda r: -np.mean(r[1]))
plt.figure(figsize=(7, 3.5))
for k, (a, values) in enumerate(rows):
    plt.plot(np.full(len(values), k), values, "o", color="0.6")
    plt.plot(k, np.mean(values), "k_", ms=18)
    print(f"{a:6} {len(values)} mice: {np.mean(values):.0%} of cells respond (mice from {min(values):.0%} to {max(values):.0%})")
plt.xticks(range(len(rows)), [r[0] for r in rows], rotation=60), plt.ylabel("share of responding cells"), plt.title("Real data: one dot for each mouse"), plt.show()

# %% [markdown]
# With $|z| > 3.3$, about 0.1% of cells would pass by luck. So shares far above that are real responses. Whether two areas *differ* is another question, and the scatter between mice answers it better than the number of cells.
#
# ## 4. Defend it
#
# **Attack: do my selection rules decide the answer?** Repeat part 2 with other thresholds.

# %%
for least, most in [(0.0, 1.0), (0.1, 0.5), (1.0, 0.5), (0.1, 0.2)]:
    k = (rate > least) & (np.abs(drift) < most) & (area != "root")
    # GAP: compute the median Fano factor for these cells, as for F_same, in value
    c = spikes[k][:, same][:, :, windows["after"]].sum(2)
    value = np.median(fano(c[c.mean(1) > 0.2]))
    # END
    print(f"rate above {least}, change below {most}: {k.sum():3} cells, median Fano factor {value:.2f}")

# %% [markdown]
# ## What this doesn't show
#
# - "Responds after the pictures" is not "sees the pictures". The mouse may move, blink or wake up. The passive trials of the original dataset help to tell these apart.
# - Spike sorting makes mistakes. Two cells taken for one raise the Fano factor, and lost spikes lower the rate.
# - The areas were not sampled at random: probes went where the experimenters aimed.
#
# ## Your turn: write it up
#
# 1. Write a methods paragraph on cell selection that another person could repeat exactly.
# 2. Repeat parts 1 and 2 on `session_Cori_2016-12-18.npz` without changing a setting.
# 3. Pick two areas and test whether they differ in their share of responding cells. What is your unit of analysis, and how many do you have?
