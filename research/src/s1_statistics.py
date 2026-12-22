# %% [markdown]
# # Support unit 1: statistics for grouped data
#
# **Real and simulated data.** Neuroscience data come in layers: trials within sessions, and sessions within animals. If you treat 10,000 trials from 10 mice as 10,000 independent facts, you will find effects that aren't there.
#
# **By the end, you can**
# 1. derive how much grouping shrinks your real sample size
# 2. show, by simulation, how often a naive test gives a false alarm
# 3. use three honest remedies: a summary for each animal, a hierarchical bootstrap, and a mixed-effects model
# 4. correct for many tests, and estimate the number of animals you need before an experiment
#
# **Data:** choices of ten mice from Steinmetz et al. (2019), [DANDI 000017](https://dandiarchive.org/dandiset/000017), CC BY 4.0.

# %%
import warnings
from pathlib import Path
from urllib.request import urlretrieve

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import statsmodels.formula.api as smf
from scipy import stats

np.set_printoptions(legacy="1.25")  # prints 0.5 and not np.float64(0.5)

warnings.filterwarnings("ignore")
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
# ## 1. The mathematics
#
# Measurement $j$ from animal $i$ is
#
# $$y_{ij} = \mu + a_i + e_{ij}, \qquad a_i \sim N(0, \tau^2), \quad e_{ij} \sim N(0, \sigma^2),$$
#
# with $m$ animals and $n$ measurements for each. Animals differ by $a_i$, which all measurements from one animal share.
#
# **Derive the variance of the grand mean.** Averaging over $n$ shrinks $e$, but not $a$:
#
# $$\operatorname{Var}(\bar y) = \frac{\tau^2}{m} + \frac{\sigma^2}{mn}.$$
#
# As $n \to \infty$, the variance stays at $\tau^2/m$. More trials can't replace more animals.
#
# The *intraclass correlation* is $\rho = \tau^2/(\tau^2+\sigma^2)$. Divide the variance above by the one that a naive analysis assumes, $(\tau^2+\sigma^2)/(mn)$, and you get the **design effect**
#
# $$D = 1 + (n-1)\rho, \qquad n_\text{effective} = \frac{mn}{D}.$$

# %%
def effective_n(m, n, rho):
    # GAP: return the effective sample size from the formula above
    return m * n / (1 + (n - 1) * rho)
    # END


assert np.isclose(effective_n(10, 1000, 0.0), 10000) and np.isclose(effective_n(10, 1000, 1.0), 10), "Check the two extremes: rho = 0 and rho = 1."
print(f"10 mice with 1,000 trials each and a correlation of only 0.05: worth {effective_n(10, 1000, 0.05):.0f} independent trials")

# %% [markdown]
# ## 2. How often does a naive test cry wolf?
#
# Simulate two groups of 5 animals with **no real difference**, and test at 5%. An honest test gives a false alarm in 5% of experiments.

# %%
def experiment(rng, m=5, n=100, tau=0.3, sigma=1.0, effect=0.0):
    """Two groups of m animals with n measurements each. Returns two arrays, animals x measurements."""
    a = rng.normal(0, tau, (m, 1)) + rng.normal(0, sigma, (m, n))
    b = effect + rng.normal(0, tau, (m, 1)) + rng.normal(0, sigma, (m, n))
    return a, b


def naive(a, b):
    return stats.ttest_ind(a.ravel(), b.ravel()).pvalue


def by_animal(a, b):
    # GAP: average within each animal, then test the animal means
    return stats.ttest_ind(a.mean(1), b.mean(1)).pvalue
    # END


rng = np.random.default_rng(0)
runs = [experiment(rng) for _ in range(2000)]
false_naive = np.mean([naive(a, b) < 0.05 for a, b in runs])
false_animal = np.mean([by_animal(a, b) < 0.05 for a, b in runs])
print(f"Simulated data. False alarms: naive {false_naive:.0%}, by animal {false_animal:.0%}")
assert false_naive > 0.3 and 0.03 < false_animal < 0.07, "The naive test should fail badly, and the test on animal means should be near 5%."

# %% [markdown]
# The correlation in this simulation is only $\rho = 0.09/1.09 \approx 0.08$, and still the naive test fails far more often than 5%. [Aarts and colleagues (2014)](https://www.nature.com/articles/nn.3648) found such grouped data in at least 53% of 314 neuroscience papers.
#
# ## 3. Real data: are mice slower on hard trials?
#
# Compare reaction times on trials with a weak difference between the pictures (0.25) and a strong one (0.75 or 1). Only correct turns count.

# %%
t = pd.read_csv(fetch("choices.csv"))
t["difference"] = (t.right - t.left).abs()
t = t[(t.included == 1) & (t.choice != 0) & (t.reward == 1) & (t.reaction > 0) & t.difference.isin([0.25, 0.75, 1.0])].copy()
t["hard"] = (t.difference == 0.25).astype(int)
t["log_rt"] = np.log(t.reaction)  # reaction times have a long tail, so work with their logarithm
print(f"{len(t)} trials, {t.session.nunique()} sessions, {t.mouse.nunique()} mice")
means = t.groupby(["mouse", "hard"]).log_rt.mean().unstack()
means["slowing"] = means[1] - means[0]
print(means.round(3))

# %% [markdown]
# ### Remedy 1: one number for each mouse
#
# Each mouse did both kinds of trials, so test whether the slowing within a mouse differs from zero.

# %%
p_naive = stats.ttest_ind(t.log_rt[t.hard == 1], t.log_rt[t.hard == 0]).pvalue
# GAP: store the p-value of a one-sample t-test on the ten values of slowing in p_mouse
p_mouse = stats.ttest_1samp(means.slowing, 0).pvalue
# END
print(f"all trials together: p = {p_naive:.2g}.  One number for each mouse: p = {p_mouse:.2g}")
print(f"mean slowing {means.slowing.mean():.3f}, which is {np.expm1(means.slowing.mean()):+.1%} in reaction time")

# %% [markdown]
# ### Remedy 2: a hierarchical bootstrap
#
# Resample in the same layers in which the data arose: first mice, then sessions of each chosen mouse, then trials of each chosen session.

# %%
tree = {m: [(s.log_rt[s.hard == 1].values, s.log_rt[s.hard == 0].values) for _, s in g.groupby("session")] for m, g in t.groupby("mouse")}
tree = {m: [(h, e) for h, e in v if len(h) > 1 and len(e) > 1] for m, v in tree.items()}


def one_resample(rng):
    """The mean slowing over mice, in one resampled dataset."""
    mice = list(tree)
    slowing = []
    for m in rng.choice(mice, len(mice)):
        hard, easy = [], []
        # GAP: draw as many sessions of mouse m as it has, with replacement. From each, resample the hard and the easy trials
        sessions = tree[m]
        for k in rng.integers(len(sessions), size=len(sessions)):
            h, e = sessions[k]
            hard.append(rng.choice(h, len(h)))
            easy.append(rng.choice(e, len(e)))
        # END
        slowing.append(np.concatenate(hard).mean() - np.concatenate(easy).mean())
    return np.mean(slowing)


rng = np.random.default_rng(3)
boot = np.array([one_resample(rng) for _ in range(2000)])
low, high = np.percentile(boot, [2.5, 97.5])
print(f"slowing {means.slowing.mean():.3f}, 95% interval {low:.3f} to {high:.3f}")
assert low < means.slowing.mean() < high

# %% [markdown]
# With few animals, a bootstrap interval tends to be too narrow. Ten mice is few. Report the number.
#
# ### Remedy 3: a mixed-effects model
#
# $$\log RT = \beta_0 + \beta_1\,\text{hard} + u_\text{mouse} + v_\text{mouse}\,\text{hard} + s_\text{session} + e$$
#
# $\beta_1$ is the effect in a typical mouse. The random slope $v$ lets the effect differ between mice. **Leaving out the random slope is a common error**, and brings the false alarms back.

# %%
model = smf.mixedlm("log_rt ~ hard", t, groups="mouse", re_formula="~hard", vc_formula={"session": "0 + C(session)"}).fit(method="lbfgs")
print(model.summary().tables[1])

# %% [markdown]
# Compare the three answers. If remedies disagree, the summary for each animal is the easiest to defend, because it makes the fewest assumptions.
#
# ## 4. Many tests, and planning
#
# Test 700 cells at 5%, and about 35 pass by luck alone. The **Benjamini-Hochberg** rule keeps the expected share of false finds among your finds below $q$. Sort the p-values. Find the largest rank $k$ with $p_{(k)} \le qk/N$, and accept all up to $k$.

# %%
def benjamini_hochberg(p, q=0.05):
    """True for each p-value that is accepted."""
    order = np.argsort(p)
    # GAP: find which sorted p-values lie below their line, then accept all up to the last of them
    below = np.flatnonzero(p[order] <= q * np.arange(1, len(p) + 1) / len(p))
    accepted = np.zeros(len(p), bool)
    if len(below):
        accepted[order[: below[-1] + 1]] = True
    # END
    return accepted


assert (benjamini_hochberg(np.array([0.01, 0.045, 0.03, 0.5]), 0.05) == stats.false_discovery_control([0.01, 0.045, 0.03, 0.5]).__le__(0.05)).all()
assert benjamini_hochberg(np.array([0.04, 0.045, 0.05, 0.049])).all(), "Accept everything up to the last p-value below its line, also those that lie above theirs."
d = np.load(fetch("counts.npz"))
name = "Lederberg_2017-12-05"
change = d[f"{name}|after"].astype(float) - d[f"{name}|before"]
p = np.array([stats.wilcoxon(c, zero_method="zsplit").pvalue if c.any() else 1.0 for c in change])
print(f"Real data. Cells that change after the pictures: {np.sum(p < 0.05)} uncorrected, {benjamini_hochberg(p).sum()} after correction, of {len(p)}")

# %% [markdown]
# ### How many animals?
#
# Simulate the experiment that you plan, with your honest test, and count how often it finds an effect of the size you care about.

# %%
def power(m, effect, n=100, repeats=1000, seed=0):
    rng = np.random.default_rng(seed)
    # GAP: return the share of simulated experiments in which by_animal gives p < 0.05
    return np.mean([by_animal(*experiment(rng, m=m, n=n, effect=effect)) < 0.05 for _ in range(repeats)])
    # END


sizes = [3, 5, 8, 12, 18, 25]
for n in (20, 100, 1000):
    plt.plot(sizes, [power(m, 0.3, n, 300) for m in sizes], "o-", label=f"{n} trials for each animal")
plt.axhline(0.8, color="k", ls=":")
plt.xlabel("animals in each group"), plt.ylabel("chance to find the effect"), plt.ylim(0, 1), plt.legend(), plt.title("Simulated data")
plt.show()

# %% [markdown]
# Ten times as many trials hardly help. More animals do, as the formula in part 1 says.
#
# ## Your turn: defend it
#
# 1. A colleague writes "n = 4,000 trials, p < 0.001". Write three questions that you would ask.
# 2. Write a methods paragraph for the reaction-time analysis: the unit of analysis, the test, and the numbers of mice, sessions and trials.
# 3. Add `reward == 0` trials. Does the conclusion hold? Decide first what you would accept as an answer.
