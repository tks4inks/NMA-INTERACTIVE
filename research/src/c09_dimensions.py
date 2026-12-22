# %% [markdown]
# # Case 9, research level: how many dimensions are real?
#
# **Real data.** Hundreds of cells, one path. You will find the hidden dimensions of a population, test how many are more than noise, and see how easily a pretty picture misleads.
#
# **Before you start:** Case 9 of the course, eigenvectors, and Case 8 at research level.
#
# **By the end, you can**
# 1. derive PCA from the singular value decomposition, and factor analysis from a probability model
# 2. choose the number of dimensions with a test that can't cheat
# 3. draw population paths that weren't shaped by the noise you want to rule out
# 4. show that structure appears in random data too, and guard against it
#
# **Data:** Steinmetz et al. (2019), [DANDI 000017](https://dandiarchive.org/dandiset/000017), CC BY 4.0.

# %%
from pathlib import Path
from urllib.request import urlretrieve

import matplotlib.pyplot as plt
import numpy as np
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
use = d["included"] & (d["choice"] != 0)
raw = d["spikes"][:, use].astype(float)
raw = raw[raw.mean((1, 2)) / 0.01 > 1]  # cells above 1 spike/s
choice, time = d["choice"][use], d["start"] + 0.01 * (np.arange(200) + 0.5)
window = (time > 0) & (time < 0.8)
counts = raw[:, :, window].sum(2).T  # trials x cells
print("trials x cells:", counts.shape)

# %% [markdown]
# ## 1. The mathematics
#
# Let $X$ be trials × cells, with each column centred. We want the direction $w$ of length 1 with the largest variance of $Xw$. With a Lagrange multiplier, $\nabla_w[w^\top X^\top Xw - \lambda(w^\top w-1)]=0$ gives $X^\top Xw=\lambda w$. So $w$ is an eigenvector of the covariance.
#
# The singular value decomposition $X=USV^\top$ gives the same directions without ever building the covariance: $X^\top X = VS^2V^\top$. The columns of $V$ are the directions, $US$ the scores, and $S^2/(n-1)$ the variances.
#
# **Factor analysis** starts from a story about how the data arose:
#
# $$x = \mu + Wz + \varepsilon,\quad z\sim N(0,I_k),\quad \varepsilon\sim N(0,\operatorname{diag}(\psi)) \;\Rightarrow\; x\sim N(\mu,\; WW^\top+\operatorname{diag}(\psi)).$$
#
# $W$ holds what cells share, and $\psi$ what each does on its own. PCA mixes the two: one cell with a very large variance can take a component for itself.
#
# **Question for you.** Why does a square root of the counts help before PCA?
#
# <details><summary>Answer</summary>For Poisson counts, the variance equals the mean, so busy cells dominate. The square root makes the variance nearly constant, about 1/4, whatever the rate.</details>

# %%
def pca(X):
    """Returns the mean, the directions (one in each row), the scores and the variances."""
    mean = X.mean(0)
    # GAP: use np.linalg.svd on the centred data, with full_matrices=False
    U, S, Vt = np.linalg.svd(X - mean, full_matrices=False)
    scores, variances = U * S, S**2 / (len(X) - 1)
    # END
    return mean, Vt, scores, variances


X = np.sqrt(counts)
mean, directions, scores, variances = pca(X)
assert np.allclose(variances, np.sort(np.linalg.eigvalsh(np.cov(X.T)))[::-1][: len(variances)], atol=1e-8), "The variances should be the eigenvalues of the covariance."
print("share of variance in the first 10 components:", (variances[:10] / variances.sum()).round(3))

# %% [markdown]
# ## 2. How many are real?
#
# ### Test 1: against shuffled trials
#
# Shuffle the trials of each cell separately. Every cell keeps its own counts, and everything that cells *share* is gone. Components that rise above such data reflect shared activity.

# %%
rng = np.random.default_rng(0)
null = []
for _ in range(50):
    # GAP: shuffle each column of X separately (rng.permuted with axis=0), and append its variances
    null.append(pca(rng.permuted(X, axis=0))[3])
    # END
null = np.percentile(null, 95, axis=0)
above = int(np.argmin(variances > null))
plt.figure(figsize=(5, 3)), plt.semilogy(variances[:60], "o-", ms=3, label="data"), plt.semilogy(null[:60], label="shuffled, 95%"), plt.xlabel("component"), plt.ylabel("variance"), plt.legend(), plt.show()
print("components above the shuffled data:", above)

# %% [markdown]
# ### Test 2: predict cells that you left out
#
# For PCA, hiding trials alone isn't a fair test: the more components you keep, the better each hidden trial is rebuilt *from itself*. So hide **cells** too. Learn on training trials. In each test trial, estimate the hidden state from some of the cells, and predict the others.

# %%
def left_out_error(X, k, rng, folds=5):
    """Mean squared error for cells that the state was not estimated from, relative to predicting each cell's mean."""
    trials, cells = rng.permutation(len(X)) % folds, rng.permutation(X.shape[1]) % folds
    error = base = 0.0
    for f in range(folds):
        train, test = X[trials != f], X[trials == f]
        m, V, _, _ = pca(train)
        V = V[:k]
        for g in range(folds):
            hidden = cells == g
            # GAP: estimate z of each test trial by ridge regression from the visible cells (penalty 1), then predict the hidden cells
            A = V[:, ~hidden]
            z = np.linalg.solve(A @ A.T + np.eye(k), A @ (test - m)[:, ~hidden].T).T
            guess = m[hidden] + z @ V[:, hidden]
            # END
            error += np.sum((test[:, hidden] - guess) ** 2)
            base += np.sum((test[:, hidden] - m[hidden]) ** 2)
    return error / base


sizes = [1, 2, 3, 5, 8, 12, 20, 40, 80]
errors = [np.mean([left_out_error(X, k, np.random.default_rng(s)) for s in range(3)]) for k in sizes]
print({k: round(e, 4) for k, e in zip(sizes, errors)})
best = sizes[int(np.argmin(errors))]
print("best number of dimensions:", best)
fake = rng.permuted(X, axis=0)
print("the same test on shuffled data:", {k: round(left_out_error(fake, k, np.random.default_rng(0)), 4) for k in (1, 3, 8)})
assert min(errors) < 1 and left_out_error(fake, 3, np.random.default_rng(0)) > 0.99, "Shuffled data should not be predictable."

# %% [markdown]
# The two tests answer different questions. The first asks what is *detectable* and the second what *helps to predict*. The number depends on trials, cells, time window and method. So "the activity is $k$-dimensional" isn't a fact about the brain. It is a statement about this recording and this test.
#
# ## 3. Paths through time
#
# Average the activity for left and right choices, and follow both means through the space of the first components. To be fair, find the space with half of the trials, and draw the other half.

# %%
smooth = np.sqrt(gaussian_filter1d(raw, 3, axis=2))  # cells x trials x time


def split(rng):
    """A random half of the trials, with half of each choice."""
    half = np.zeros(len(choice), bool)
    for c in (-1, 1):
        i = np.flatnonzero(choice == c)
        half[rng.permutation(i)[: len(i) // 2]] = True
    return half


def paths(labels, half):
    """Mean paths of both choices in trials outside `half`, in a space found with the trials in `half`. Returns 2 x time x 3."""
    # GAP: join the two mean paths of the trials in `half` (time x cells each) and run pca on them. Then project the mean paths of the other trials
    learn = np.vstack([smooth[:, half & (labels == c)].mean(1).T for c in (-1, 1)])
    m, V, _, _ = pca(learn)
    return np.stack([(smooth[:, ~half & (labels == c)].mean(1).T - m) @ V[:3].T for c in (-1, 1)])
    # END


def gap(p):
    """Distance between the two paths at every moment."""
    return np.linalg.norm(p[0] - p[1], axis=1)


half = split(np.random.default_rng(1))
P = paths(choice, half)
rng = np.random.default_rng(2)
null_gap = np.array([gap(paths(rng.permutation(choice), split(rng))) for _ in range(40)])
fig, axes = plt.subplots(1, 2, figsize=(10, 3.6))
for p, name in zip(P, ("left", "right")):
    axes[0].plot(p[:, 0], p[:, 1], label=name), axes[0].plot(*p[50, :2], "ko", ms=4)
axes[0].set_xlabel("component 1"), axes[0].set_ylabel("component 2"), axes[0].legend(), axes[0].set_title("Real data. Dot: pictures appear")
axes[1].plot(time, gap(P), label="left and right"), axes[1].fill_between(time, null_gap.min(0), null_gap.max(0), color="0.85", label="shuffled choices")
axes[1].set_xlabel("s"), axes[1].set_ylabel("distance"), axes[1].legend(), plt.show()
limit = np.percentile(null_gap.max(1), 95)
print(f"distance before the pictures {gap(P)[:50].mean():.2f}, at most {gap(P).max():.2f} at {time[gap(P).argmax()]:.2f} s. Limit from shuffles, all moments together: {limit:.2f}")

# %% [markdown]
# As in Case 8, left and right choices come with different *pictures*. The paths differ for both reasons.
#
# ## 4. Defend it: smooth paths from pure noise
#
# Smoothing makes neighbouring moments alike. PCA on smooth noise gives sine-like curves, and pairs of them draw beautiful arcs and loops. Try it with random walks, where nothing is there to find.

# %%
rng = np.random.default_rng(3)
walk = np.cumsum(rng.normal(size=(200, 300)), axis=0)  # time x cells, all independent
# GAP: run pca on walk. Store its scores in fake_scores, and the share of variance of the first three components together in share
_, _, fake_scores, v = pca(walk)
share = v[:3].sum() / v.sum()
# END
print(f"300 independent random walks: 3 components hold {share:.0%} of the variance")
fig, axes = plt.subplots(1, 2, figsize=(9, 3))
axes[0].plot(fake_scores[:, :3], label=["1", "2", "3"]), axes[0].legend(), axes[0].set_xlabel("time")
axes[1].plot(fake_scores[:, 0], fake_scores[:, 1]), axes[1].set_title("Simulated data: a 'path' made of nothing"), plt.show()
assert share > 0.6

# %% [markdown]
# So neither smooth components nor a few components with most of the variance show coordination. You need a control that keeps the smoothness and destroys the claim. Shuffling *choices* does this for the paths above, and shuffling *time* would not.
#
# ## What this doesn't show
#
# - A low number of dimensions can come from a simple task. An animal that does two things may show two dimensions.
# - Components are directions in the data, not mechanisms.
#
# ## Your turn: write it up
#
# 1. Report the number of dimensions with its test in two sentences.
# 2. Compare with `sklearn.decomposition.FactorAnalysis`, scored by held-out likelihood. Do the two agree? Which cells disagree most, and why?
# 3. Read the [Neural Latents Benchmark](https://arxiv.org/abs/2109.04463). How does its test with left-out cells compare with yours?
