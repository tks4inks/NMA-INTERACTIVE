# %% [markdown]
# # Case 2, research level: fit the choices of ten mice
#
# **Real data.** A psychometric curve says how often a mouse turns right for each pair of pictures. You will fit rival models of it, and choose between them fairly.
#
# **Before you start:** Case 2 of the course, and support unit 1 on grouped data.
#
# **By the end, you can**
# 1. write the likelihood of a psychometric model with lapses, and fit it by maximum likelihood
# 2. check that your fit can recover known parameters, before you trust it
# 3. compare models on held-out sessions, mouse by mouse
# 4. put an honest interval on a parameter
#
# **Data:** Steinmetz et al. (2019), [DANDI 000017](https://dandiarchive.org/dandiset/000017), CC BY 4.0.

# %%
from pathlib import Path
from urllib.request import urlretrieve

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from scipy import stats
from scipy.optimize import minimize
from scipy.special import expit  # the sigmoid, safe for large values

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


t = pd.read_csv(fetch("choices.csv"))
t = t[(t.included == 1) & (t.choice != 0)].copy()  # trials with a turn
t["y"] = (t.choice > 0).astype(int)  # 1 = right
print(f"{len(t)} turns in {t.session.nunique()} sessions of {t.mouse.nunique()} mice")

# %% [markdown]
# We leave out trials without a turn. That is a decision, and it has a cost: if mice skip trials for a reason, the rest are a biased sample. Part 4 returns to this.
#
# ## 1. The mathematics
#
# With contrasts $c_L$ and $c_R$, let the drive towards right be
#
# $$z = b + s_R\,c_R^{\,q} - s_L\,c_L^{\,q}.$$
#
# $b$ is a side bias, $s_L$ and $s_R$ are the sensitivities, and $q$ bends the effect of contrast. With $q<1$, faint pictures count for more than their contrast suggests. Mice also make mistakes on easy trials. With lapse rates $\gamma$ (turns right whatever it sees) and $\lambda$ (turns left whatever it sees):
#
# $$P(\text{right}) = \gamma + (1-\gamma-\lambda)\,\sigma(z).$$
#
# The log-likelihood of independent choices is $\sum_i y_i\log P_i + (1-y_i)\log(1-P_i)$. With lapses, it is no longer concave. So a search can stop in a local optimum, and you must start it from several places.
#
# **Question for you.** What does a single error on a very easy trial do to a fit *without* lapses?
#
# <details><summary>Answer</summary>Without lapses, P is close to 0 or 1 on easy trials, so an error there costs an enormous amount of log-likelihood. The fit avoids the cost by making the curve shallower everywhere. The mouse then looks less sensitive than it is.</details>
#
# ## 2. Build it
#
# Search in an unlimited space, and transform: `exp` keeps a parameter above 0, and a scaled sigmoid keeps lapses between 0 and 0.4.

# %%
NAMES = ["bias", "s_left", "s_right", "q", "gamma", "lambda"]


def unpack(v):
    return np.array([v[0], np.exp(v[1]), np.exp(v[2]), np.exp(v[3]), 0.4 / (1 + np.exp(-v[4])), 0.4 / (1 + np.exp(-v[5]))])


def p_right(theta, left, right):
    b, sl, sr, q, gamma, lam = theta
    # GAP: compute the drive z, then return the chance to turn right, with lapses
    z = b + sr * right**q - sl * left**q
    return gamma + (1 - gamma - lam) * expit(z)
    # END


def nll(theta, left, right, y):
    """Negative log-likelihood."""
    p = np.clip(p_right(theta, left, right), 1e-9, 1 - 1e-9)
    # GAP: return minus the Bernoulli log-likelihood of the choices y
    return -np.sum(y * np.log(p) + (1 - y) * np.log(1 - p))
    # END


assert np.isclose(p_right([0, 1, 1, 1, 0.1, 0.1], 0.0, 0.0), 0.5) and np.isclose(p_right([0, 1, 99, 1, 0.1, 0.05], 0.0, 1.0), 0.95), "On a very easy right trial, the chance is 1 minus lambda."
assert np.isclose(nll([0, 1, 1, 1, 0, 0], np.zeros(4), np.zeros(4), np.array([0, 1, 1, 0])), 4 * np.log(2)), "A coin costs log(2) for each trial."

# %% [markdown]
# A model is this function with some parameters fixed. That makes rivals easy to compare.

# %%
START = np.array([0.0, np.log(4), np.log(4), np.log(0.7), -2.5, -2.5])
MODELS = {  # which of the six are free. The others stay at a fixed value
    "linear": dict(free=[0, 1, 2], fixed={3: 0.0, 4: -40, 5: -40}),
    "bent": dict(free=[0, 1, 2, 3], fixed={4: -40, 5: -40}),
    "linear + lapses": dict(free=[0, 1, 2, 4, 5], fixed={3: 0.0}),
    "bent + lapses": dict(free=[0, 1, 2, 3, 4, 5], fixed={}),
}


def fit(model, left, right, y, starts=4, seed=0):
    """Returns the six parameters and the negative log-likelihood of the best of several searches."""
    free, fixed = MODELS[model]["free"], MODELS[model]["fixed"]
    rng, best = np.random.default_rng(seed), None

    def cost(v):
        full = START.copy()
        for k, value in fixed.items():
            full[k] = value
        full[free] = v
        return nll(unpack(full), left, right, y) + 0.01 * np.sum((v - START[free]) ** 2)  # a very weak pull that keeps the search finite

    for k in range(starts):
        r = minimize(cost, START[free] + (k > 0) * rng.normal(0, 0.7, len(free)), method="L-BFGS-B")
        if best is None or r.fun < best.fun:
            best = r
    full = START.copy()
    for k, value in fixed.items():
        full[k] = value
    full[free] = best.x
    theta = unpack(full)
    return theta, nll(theta, left, right, y)


# %% [markdown]
# ### Recover known parameters first
#
# Make choices from parameters that you picked, with the pictures of a real mouse. Then fit them. If the fit can't find the truth here, it can't find it in real data either.

# %%
one = t[t.mouse == "Lederberg"]
L, R = one.left.values, one.right.values
rng = np.random.default_rng(1)
truth, found = [], []
for k in range(40):
    theta = np.array([rng.normal(0, 0.5), np.exp(rng.normal(1.4, 0.4)), np.exp(rng.normal(1.4, 0.4)), rng.uniform(0.3, 1.2), rng.uniform(0.01, 0.15), rng.uniform(0.01, 0.15)])
    # GAP: simulate a choice for each trial from theta, and fit the full model ("bent + lapses") to them, with starts=2
    y = (rng.random(len(L)) < p_right(theta, L, R)).astype(int)
    estimate, _ = fit("bent + lapses", L, R, y, starts=2)
    # END
    truth.append(theta), found.append(estimate)
truth, found = np.array(truth), np.array(found)
fig, axes = plt.subplots(1, 6, figsize=(14, 2.6))
for k, ax in enumerate(axes):
    ax.plot(truth[:, k], found[:, k], ".")
    ax.plot(*[[truth[:, k].min(), truth[:, k].max()]] * 2, "k:")
    ax.set_title(f"{NAMES[k]}, r = {stats.spearmanr(truth[:, k], found[:, k])[0]:.2f}"), ax.set_xlabel("true")
axes[0].set_ylabel("found")
plt.tight_layout(), plt.show()
print({n: round(float(stats.spearmanr(truth[:, k], found[:, k])[0]), 2) for k, n in enumerate(NAMES)})

# %% [markdown]
# Rank correlations close to 1 mean that you may interpret the parameter. Where they are poor, the data can't pin that parameter down, however small its error bar looks.
#
# ## 3. Use it on real data
#
# For each mouse, hold out one session, fit on its others, and score the held-out session in **bits per trial better than the bias alone**. One mouse has a single session, so it can't take part.

# %%
def held_out(model, mouse):
    """Mean gain over a constant guess, in bits per trial, on sessions that the fit has not seen."""
    g = t[t.mouse == mouse]
    gain, trials = 0.0, 0
    for s in g.session.unique():
        train, test = g[g.session != s], g[g.session == s]
        # GAP: fit on train, and get the negative log-likelihood of test. Also get the cost of always guessing the share of right turns in train
        theta, _ = fit(model, train.left.values, train.right.values, train.y.values, starts=2)
        cost = nll(theta, test.left.values, test.right.values, test.y.values)
        share = train.y.mean()
        guess = -np.sum(test.y * np.log(share) + (1 - test.y) * np.log(1 - share))
        # END
        gain, trials = gain + (guess - cost) / np.log(2), trials + len(test)
    return gain / trials


mice = [m for m, g in t.groupby("mouse") if g.session.nunique() > 1]
table = pd.DataFrame({m: {name: held_out(name, m) for name in MODELS} for m in mice}).T
print(table.round(3)), print("mean over mice:", table.mean().round(3).to_dict())
best = table.mean().idxmax()
for name in MODELS:
    if name != best:
        d = table[best] - table[name]
        print(f"{best} minus {name}: {d.mean():+.4f} bits, better in {np.sum(d > 0)} of {len(d)} mice, p = {stats.wilcoxon(d).pvalue:.3f}")

# %%
assert (table > 0).all().all(), "Every model should beat a constant guess. Is the likelihood taken on the held-out session?"

# %% [markdown]
# The comparison treats the mouse as the unit. If the winner leads by a hair in half of the mice, say that the data don't separate the models.
#
# ### An honest interval
#
# Bootstrap whole sessions, because trials of one session resemble each other.

# %%
mouse = "Hench"
g = t[t.mouse == mouse]
theta, _ = fit("bent + lapses", g.left.values, g.right.values, g.y.values)
parts = [s for _, s in g.groupby("session")]
rng = np.random.default_rng(5)
boots = []
for _ in range(60):
    # GAP: draw as many sessions as there are, with replacement, join them with pd.concat, and append the fitted parameters to boots
    b = pd.concat([parts[k] for k in rng.integers(len(parts), size=len(parts))])
    boots.append(fit("bent + lapses", b.left.values, b.right.values, b.y.values, starts=1)[0])
    # END
low, high = np.percentile(boots, [2.5, 97.5], axis=0)
for k, n in enumerate(NAMES):
    print(f"{mouse}: {n:8} {theta[k]:6.2f}   95% interval {low[k]:6.2f} to {high[k]:6.2f}")

# %% [markdown]
# This mouse has only four sessions, so the interval is a rough guide. Look at the sensitivities and at $q$: some intervals are enormous. When $q$ is close to 0, every picture counts the same, and a large $s$ can make up for it. The two parameters trade off against each other. The *curve* is well known here, and its *parameters* are not. Never report one of them without the other.
#
# ## 4. Defend it
#
# **Attack 1: is the bias stable?** The model assumes one curve for the whole session. Compare the bias in the first and second half of each session.

# %%
halves = []
for s, g in t.groupby("session"):
    middle = g.trial.median()
    b = []
    for part in (g[g.trial <= middle], g[g.trial > middle]):
        b.append(fit("linear", part.left.values, part.right.values, part.y.values, starts=1)[0][0])
    halves.append((g.mouse.iloc[0], b[0], b[1]))
halves = pd.DataFrame(halves, columns=["mouse", "first", "second"])
print(f"bias in the two halves: correlation {stats.pearsonr(halves['first'], halves['second'])[0]:.2f}, typical change {np.median(np.abs(halves['second'] - halves['first'])):.2f}")

# %% [markdown]
# **Attack 2: does the last trial matter?** Trials are assumed independent. Add the last choice to a logistic model, and test its weight across mice. If mice repeat themselves, the likelihood above is mistaken in its assumption, though its curves may still be useful.

# %%
import warnings

from sklearn.linear_model import LogisticRegression

warnings.filterwarnings("ignore", category=FutureWarning)

weights = []
for m, g in t.groupby("mouse"):
    g = g.sort_values(["session", "trial"])
    last = g.groupby("session").choice.shift(1)
    ok = last.notna().values
    X = np.column_stack([g.right**0.5, g.left**0.5, last])[ok]
    weights.append(LogisticRegression(C=100, max_iter=1000).fit(X, g.y.values[ok]).coef_[0, 2])
weights = np.array(weights)
print("weight of the last choice, for each mouse:", weights.round(2), f"p = {stats.ttest_1samp(weights, 0).pvalue:.3f}")

# %% [markdown]
# **A trap in attack 2:** a bias that drifts slowly also makes neighbouring choices alike. So even if a weight were reliably positive, it wouldn't prove that the mouse looks back at its last choice.
#
# ## Your turn: write it up
#
# 1. State in two sentences which model you prefer, by how much, and in how many mice.
# 2. Trials without a turn were left out. Extend the model to three outcomes (left, right, none) with two drives, as the original authors did. Which conclusions change?
# 3. Repeat the recovery with 150 trials instead of a whole mouse. Which parameters would you no longer report?
