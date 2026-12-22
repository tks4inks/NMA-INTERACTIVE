# %% [markdown]
# # Case 11, research level: does a network see like a brain?
#
# **Real and simulated data.** A mouse saw 120 patterns of stripes. You show the same patterns to a convolutional network, and compare the two. The hard part is deciding what a high score would mean.
#
# **Before you start:** Case 11 of the course, Case 10 at research level.
#
# **By the end, you can**
# 1. derive convolution as a restricted linear layer, and check your version against PyTorch
# 2. compare representations with crossvalidated distances that are 0 when nothing is there
# 3. compute a noise ceiling, and read a score against it
# 4. test a claim of similarity against rivals that need no learning
#
# **Data:** Allen Institute, Visual Coding (Neuropixels), session 719161530, from [DANDI 000021](https://dandiarchive.org/dandiset/000021), CC BY 4.0. Reference: Siegle et al. (2021), *Nature* 592, 86-92. The stripes are drawn again here from their settings.

# %%
from pathlib import Path
from urllib.request import urlretrieve

import matplotlib.pyplot as plt
import numpy as np
import torch
from scipy import stats
from torch import nn

np.set_printoptions(legacy="1.25")  # prints 0.5 and not np.float64(0.5)

torch.manual_seed(0)

DATA = "https://raw.githubusercontent.com/tks4inks/nma-interactive/main/research/data/"


def fetch(name):
    """Path of a data file. Downloads it the first time."""
    local = Path("../data") / name
    if local.exists():
        return local
    if not Path(name).exists():
        urlretrieve(DATA + name, name)
    return Path(name)


d = np.load(fetch("allen_static.npz"))
shown = np.isfinite(d["orientation"])
conditions, label = np.unique(np.column_stack([d["orientation"], d["spatial"], d["phase"]])[shown], axis=0, return_inverse=True)
label = label.ravel()
counts, area = np.sqrt(d["counts"][:, shown].T.astype(float)), d["area"]  # trials x cells
print(f"{len(conditions)} patterns, {np.bincount(label).min()} to {np.bincount(label).max()} trials each, {counts.shape[1]} cells")
print("orientations", np.unique(conditions[:, 0]), "| stripes per degree", np.unique(conditions[:, 1]), "| phases", np.unique(conditions[:, 2]))

# %% [markdown]
# ## 1. The mathematics of convolution
#
# A fully connected layer from an $n\times n$ picture to an $n\times n$ map has $n^4$ weights. A convolution makes two restrictions: each unit sees only a small patch, and all units **share** the same weights $K$:
#
# $$Y_{ij}=\sum_{a,b}K_{ab}\,X_{i+a,\,j+b}.$$
#
# That leaves $k^2$ weights. **Show what sharing buys**: move the picture by one step, and the map moves by one step too, $Y[\text{shift}(X)]=\text{shift}(Y[X])$. This is called equivariance.

# %%
def convolve(X, K):
    """X is n x n, K is k x k. Returns the map where the patch fits, (n - k + 1) squared."""
    n, k = len(X), len(K)
    out = np.empty((n - k + 1, n - k + 1))
    for i in range(n - k + 1):
        for j in range(n - k + 1):
            # GAP: the weighted sum of the patch that starts at i, j
            out[i, j] = np.sum(K * X[i : i + k, j : j + k])
            # END
    return out


rng = np.random.default_rng(0)
X, K = rng.normal(size=(12, 12)), rng.normal(size=(3, 3))
theirs = nn.functional.conv2d(torch.tensor(X)[None, None], torch.tensor(K)[None, None])[0, 0].numpy()
assert np.allclose(convolve(X, K), theirs), "Your map differs from PyTorch's."
assert np.allclose(convolve(np.roll(X, 1, 0), K)[1:], convolve(X, K)[:-1]), "Moving the picture should move the map."

# %% [markdown]
# ## 2. Distances that don't lie
#
# To compare systems with different units, compare their **distances between patterns**. For every pair of patterns $i,j$, ask how far apart the responses are. All pairs together form a representational dissimilarity matrix (RDM).
#
# **Derive the trap.** The measured mean response to a pattern is $\hat\mu_i=\mu_i+\varepsilon_i$. Then
#
# $$E\lVert\hat\mu_i-\hat\mu_j\rVert^2=\lVert\mu_i-\mu_j\rVert^2+\underbrace{E\lVert\varepsilon_i-\varepsilon_j\rVert^2}_{>0}.$$
#
# Noise alone makes patterns look different. The cure: estimate the difference twice, from independent halves $A$ and $B$ of the trials, and multiply, $(\hat\mu^A_i-\hat\mu^A_j)\cdot(\hat\mu^B_i-\hat\mu^B_j)$. The noise terms are independent, so their product averages to 0. This **crossvalidated distance** can be negative, and is 0 on average when nothing is there.

# %%
pairs = np.triu_indices(len(conditions), 1)


def means(x, label, trials):
    """Mean response to each pattern, patterns x cells, from some of the trials."""
    return np.stack([x[trials & (label == c)].mean(0) for c in range(label.max() + 1)])


def crossvalidated(x, label, rng, repeats=5):
    """Crossvalidated squared distance for every pair of patterns, averaged over random halves."""
    total = np.zeros(len(pairs[0]))
    for _ in range(repeats):
        half = np.zeros(len(label), bool)
        for c in range(label.max() + 1):
            i = np.flatnonzero(label == c)
            half[rng.permutation(i)[: len(i) // 2]] = True
        # GAP: the mean responses of both halves, then the product of their differences for all pairs, summed over cells. Divide by the number of cells, and add to total
        A, B = means(x, label, half), means(x, label, ~half)
        total += np.mean((A[pairs[0]] - A[pairs[1]]) * (B[pairs[0]] - B[pairs[1]]), axis=1)
        # END
    return total / repeats


z = (counts - counts.mean(0)) / (counts.std(0) + 1e-9)
v1 = z[:, area == "VISp"]
rng = np.random.default_rng(1)
shuffled = rng.permutation(label)
plain = lambda lab: np.mean((lambda m: (m[pairs[0]] - m[pairs[1]]) ** 2)(means(v1, lab, np.ones(len(lab), bool))))
print(f"plain distance: real patterns {plain(label):.4f}, shuffled {plain(shuffled):.4f}")
print(f"crossvalidated: real patterns {crossvalidated(v1, label, rng).mean():.4f}, shuffled {crossvalidated(v1, shuffled, rng).mean():.4f}")
assert abs(crossvalidated(v1, shuffled, rng).mean()) < 0.1 * plain(shuffled), "With shuffled patterns, the crossvalidated distance should be near 0."

# %% [markdown]
# ## 3. The network and its rivals
#
# Draw the stripes, and train a small convolutional network to tell the tilt. Then take its middle layer. The rivals never learned anything:
#
# - **pixels**: the pictures themselves
# - **untrained**: the same network before learning
# - **orientation only**: a distance that depends on nothing but the tilt
# - **stripe width only**: the same for the width of the stripes

# %%
SIZE, DEGREES = 48, 40.0  # pixels, and the part of the visual field that they cover


def stripes(orientation, spatial, phase, contrast=1.0):
    y, x = np.mgrid[0:SIZE, 0:SIZE] * DEGREES / SIZE
    t = np.radians(orientation)
    return contrast * np.sin(2 * np.pi * (spatial * (x * np.cos(t) + y * np.sin(t)) + phase))


pictures = torch.tensor(np.array([stripes(*c) for c in conditions]), dtype=torch.float32)[:, None]


class Net(nn.Module):
    def __init__(self):
        super().__init__()
        self.see = nn.Sequential(nn.Conv2d(1, 16, 7, padding=3), nn.ReLU(), nn.MaxPool2d(4), nn.Conv2d(16, 32, 5, padding=2), nn.ReLU(), nn.MaxPool2d(4))
        self.answer = nn.Linear(32 * 3 * 3, 2)

    def forward(self, x):
        h = self.see(x).flatten(1)
        return self.answer(h), h


def trained(seed, steps=300):
    """Learns to report the tilt, as cos and sin of twice the angle, for random stripes in noise. Returns the network before and after."""
    torch.manual_seed(seed)
    rng, net = np.random.default_rng(seed), Net()
    before = Net()
    before.load_state_dict(net.state_dict())
    opt = torch.optim.Adam(net.parameters(), lr=2e-3)
    for _ in range(steps):
        t = rng.uniform(0, 180, 48)
        x = np.array([stripes(a, np.exp(rng.uniform(np.log(0.02), np.log(0.32))), rng.random(), rng.uniform(0.3, 1)) for a in t]) + rng.normal(0, 0.5, (48, SIZE, SIZE))
        # GAP: compute the target (cos and sin of twice the angle), the mean squared error of the network's answer, and take one learning step
        target = torch.tensor(np.column_stack([np.cos(np.radians(2 * t)), np.sin(np.radians(2 * t))]), dtype=torch.float32)
        loss = ((net(torch.tensor(x, dtype=torch.float32)[:, None])[0] - target) ** 2).mean()
        opt.zero_grad(), loss.backward(), opt.step()
        # END
    return before, net, loss.item()


def tilt_distance(a, b):
    """The distance between two tilts in degrees, at most 90, since stripes at 0 and 180 look the same."""
    # GAP: return it. Check it on 0 and 150, which are 30 degrees apart
    return np.abs((a - b + 90) % 180 - 90)
    # END


def rdm(features):
    """Distances 1 - correlation between the patterns."""
    return 1 - np.corrcoef(features)[pairs]


before, net, loss = trained(0)
with torch.no_grad():
    inner, inner_before = net(pictures)[1].numpy(), before(pictures)[1].numpy()
tilt, width = conditions[:, 0], np.log2(conditions[:, 1])
models = {
    "trained network": rdm(inner),
    "untrained network": rdm(inner_before),
    "pixels": rdm(pictures.numpy().reshape(len(conditions), -1)),
    "orientation only": tilt_distance(tilt[pairs[0]], tilt[pairs[1]]),
    "stripe width only": np.abs(width[pairs[0]] - width[pairs[1]]),
}
print(f"error at the end of training {loss:.3f} (guessing gives 0.5)")
assert loss < 0.2 and models["orientation only"].max() == 90 and tilt_distance(0, 150) == 30

# %% [markdown]
# ## 4. Compare, and read the score against its ceiling
#
# Even a perfect model can't predict noise. Split the trials into halves, compute the brain's RDM from each, and correlate them. This tells how well the brain agrees *with itself*. We use rank correlations, since the scales of distance differ.
#
# **A trap:** the 7,140 pairs come from only 120 patterns, so they aren't independent. For an error bar, resample **patterns**, not pairs.

# %%
def reliability(x, rng, repeats=10):
    """Rank correlation of the crossvalidated RDMs from two halves of the trials, corrected to the full number of trials (Spearman-Brown)."""
    r = []
    for _ in range(repeats):
        half = np.zeros(len(label), bool)
        for c in range(len(conditions)):
            i = np.flatnonzero(label == c)
            half[rng.permutation(i)[: len(i) // 2]] = True
        r.append(stats.spearmanr(crossvalidated(x[half], label[half], rng, 1), crossvalidated(x[~half], label[~half], rng, 1))[0])
    # GAP: average r, then return 2r / (1 + r)
    r = np.mean(r)
    return 2 * r / (1 + r)
    # END


def with_error(brain, model, rng, repeats=200):
    """Rank correlation, and its 95% interval from resampled patterns."""
    n = len(conditions)
    B, M = np.zeros((n, n)), np.zeros((n, n))
    B[pairs], M[pairs] = brain, model
    B, M = B + B.T, M + M.T
    out = []
    for _ in range(repeats):
        k = rng.integers(n, size=n)
        i, j = k[pairs[0]], k[pairs[1]]
        ok = i != j  # a pattern drawn twice has no distance to itself
        out.append(stats.spearmanr(B[i[ok], j[ok]], M[i[ok], j[ok]])[0])
    return stats.spearmanr(brain, model)[0], *np.percentile(out, [2.5, 97.5])


rng = np.random.default_rng(3)
brain = crossvalidated(v1, label, rng, 20)
# The correlation of a perfect model with noisy data is the square root of the reliability
ceiling = np.sqrt(max(reliability(v1, rng), 0))
print(f"primary visual cortex, {v1.shape[1]} cells. Ceiling {ceiling:.2f}")
scores = {name: with_error(brain, m, rng) for name, m in models.items()}
for name, (r, low, high) in scores.items():
    print(f"  {name:18} r = {r:+.2f} ({low:+.2f} to {high:+.2f}), {max(r, 0) / ceiling:.0%} of the ceiling")

fig, axes = plt.subplots(1, 3, figsize=(11, 3.4))
order = np.lexsort((conditions[:, 2], conditions[:, 0], conditions[:, 1]))
for ax, (name, m) in zip(axes, {"real data: visual cortex": brain, "trained network": models["trained network"], "stripe width only": models["stripe width only"]}.items()):
    M = np.zeros((len(conditions),) * 2)
    M[pairs] = m
    ax.imshow(stats.rankdata(M + M.T).reshape(M.shape)[order][:, order]), ax.set_title(name), ax.set_xlabel("patterns, by width, then tilt")
plt.tight_layout(), plt.show()

# %% [markdown]
# Which model wins? **Not the trained one.** The same network *before* learning resembles the cortex more, and rules as simple as "how wide are the stripes" do about as well as the trained network or better. Learning to report the tilt taught it to throw away the width of the stripes, and the cortex keeps that.
#
# So a paper that showed only the trained network, with its interval far above 0, would have told a misleading story. Every number in it would have been right.
#
# ## 5. Defend it
#
# **Attack 1: does the trained network add anything to the simple rules?** Take away what width, tilt and pixels explain, and correlate the rest.

# %%
ranks = lambda x: (stats.rankdata(x) - (len(x) + 1) / 2) / len(x)


def beyond(brain, model, others):
    """Partial rank correlation of brain and model, given the others."""
    # GAP: regress the ranks of brain and of model on the ranks of the others, and correlate what is left
    X = np.column_stack([ranks(o) for o in others])
    rest = [y - X @ np.linalg.lstsq(X, y, rcond=None)[0] for y in (ranks(brain), ranks(model))]
    return np.corrcoef(*rest)[0, 1]
    # END


simple = [models[k] for k in ("stripe width only", "orientation only", "pixels")]
print(f"beyond the simple rules: trained {beyond(brain, models['trained network'], simple):+.2f}, untrained {beyond(brain, models['untrained network'], simple):+.2f}")

# %% [markdown]
# **Attack 2: another network, another area.** Train three networks that differ only in their random start. And compare with the hippocampus, which should *not* look like a visual network.

# %%
others = []
for seed in (1, 2, 3):
    others.append(rdm(trained(seed)[1](pictures)[1].detach().numpy()))
print("networks with other starts, against the cortex:", [round(stats.spearmanr(brain, m)[0], 2) for m in others], "| against the first network:", [round(stats.spearmanr(models["trained network"], m)[0], 2) for m in others])
for a in ("LGd", "VISp", "VISl", "VISam", "CA1"):
    x = z[:, area == a]
    rel = reliability(x, rng, 4)
    print(f"{a:6} {x.shape[1]:3} cells: reliability {rel:+.2f}, trained network {stats.spearmanr(crossvalidated(x, label, rng), models['trained network'])[0]:+.2f}")

# %% [markdown]
# Where the reliability is near 0, there is nothing to explain, and a low score says nothing about the model.
#
# ## What this doesn't show
#
# - Stripes are poor pictures. Models that agree on them can disagree about everything else. Natural pictures separate models better.
# - A network trained by backpropagation on labels isn't a claim about how a mouse learns.
# - An RDM ignores *which* cells carry the information, and whether other areas can read it.
#
# ## Your turn: write it up
#
# 1. Write one sentence that states the similarity, its ceiling and the best simple rival.
# 2. `allen_scenes.npz` holds responses to 118 natural pictures. The pictures themselves aren't included. What can you still test, for example between areas? Do it.
# 3. Read Schaeffer, Khona and Fiete (2022), "No free lunch from deep learning in neuroscience" (NeurIPS). Which of its warnings applies to your analysis?
