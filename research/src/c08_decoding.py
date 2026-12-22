# %% [markdown]
# # Case 8, research level: what does "decoding choice" show?
#
# **Real data.** You will read a mouse's choice from hundreds of cells, moment by moment. Then you will try to destroy your own result.
#
# **Before you start:** Case 8 of the course, NumPy, and logistic regression at the level of "a weighted sum put through a sigmoid".
#
# **By the end, you can**
# 1. derive the gradient of a penalised Bernoulli likelihood, and fit it with your own code
# 2. choose the penalty without leaking the test data (nested cross-validation)
# 3. follow decoding through time, and compare it with a proper null distribution
# 4. separate "carries choice" from "carries the stimulus that led to the choice"
#
# **Data:** Steinmetz et al. (2019), *Nature* 576, 266-273, from [DANDI 000017](https://dandiarchive.org/dandiset/000017), CC BY 4.0. Changes are listed beside the data.
#
# Cells marked `YOUR CODE` are for you. The cell after each one checks your work. A solved copy is in the same folder.

# %%
import warnings
from pathlib import Path
from urllib.request import urlretrieve

import matplotlib.pyplot as plt
import numpy as np
from sklearn.linear_model import LogisticRegression

np.set_printoptions(legacy="1.25")  # prints 0.5 and not np.float64(0.5)

warnings.filterwarnings("ignore", category=FutureWarning)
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
turned = d["included"] & (d["choice"] != 0)  # trials on which the mouse turned the wheel
spikes = d["spikes"][:, turned]  # cells x trials x time (10 ms bins)
choice = (d["choice"][turned] > 0).astype(float)  # 1 = right, 0 = left
contrast = d["right"][turned] - d["left"][turned]  # above 0: the right picture is stronger
area = d["area"]
time = d["start"] + d["bin"] * (np.arange(spikes.shape[2]) + 0.5)
print(f"{spikes.shape[0]} cells, {spikes.shape[1]} trials, {choice.mean():.0%} right choices")
print(f"median go sound {np.median(d['go'][turned]):.2f} s and response {np.median(d['response'][turned]):.2f} s after the pictures")

# %% [markdown]
# Look at the timing before you analyse anything. The mouse must wait for a go sound. Any activity after the wheel starts to move may reflect the movement itself, and not the decision.
#
# ## 1. The mathematics
#
# Let $x_i \in \mathbb{R}^p$ be the spike counts on trial $i$, and $y_i \in \{0,1\}$ the choice. The model is
#
# $$p_i = P(y_i = 1 \mid x_i) = \sigma(w^\top x_i + b), \qquad \sigma(z) = \frac{1}{1+e^{-z}}.$$
#
# The trials are treated as independent, so the negative log-likelihood is a sum. We add a quadratic penalty, which is the same as a Gaussian prior on $w$ with variance $1/\lambda$:
#
# $$L(w,b) = -\sum_i \big[y_i \log p_i + (1-y_i)\log(1-p_i)\big] + \tfrac{\lambda}{2}\lVert w\rVert^2.$$
#
# **Derive the gradient on paper first.** Use $\sigma'(z) = \sigma(z)(1-\sigma(z))$. The factors $p_i(1-p_i)$ cancel, and what remains is the prediction error, weighted by the input:
#
# $$\nabla_w L = X^\top (p - y) + \lambda w, \qquad \frac{\partial L}{\partial b} = \sum_i (p_i - y_i).$$
#
# Differentiate again: the Hessian is $H = X^\top S X + \lambda I$ with $S = \mathrm{diag}(p_i(1-p_i))$. It is positive definite in $w$, so $L$ is convex and has a single minimum. Newton's method finds it in a few steps: $\theta \leftarrow \theta - H^{-1}\nabla L$.
#
# **Question for you.** There are more cells than trials here ($p > n$). What happens to the minimum when $\lambda = 0$?
#
# <details><summary>Answer</summary>With more cells than trials, some direction in the space of weights usually separates the training trials perfectly. The likelihood then keeps rising as the weights grow, so there is no finite solution. The penalty is not a refinement here. Without it, the problem has no answer.</details>
#
# ## 2. Build it
#
# Write the loss and its gradient, then one Newton step. `theta` holds the weights followed by the bias. The bias is not penalised.

# %%
def loss_and_gradient(theta, X, y, lam):
    """X is trials x cells. Returns the penalised loss and its gradient."""
    Z = np.column_stack([X, np.ones(len(X))])
    penalty = np.r_[np.full(X.shape[1], lam), 0.0]
    # GAP: compute z, then the loss (use np.logaddexp(0, z) so that large values don't overflow), then the gradient
    z = Z @ theta
    p = 1 / (1 + np.exp(-z))
    loss = np.sum(np.logaddexp(0, z) - y * z) + 0.5 * np.sum(penalty * theta**2)
    gradient = Z.T @ (p - y) + penalty * theta
    # END
    return loss, gradient


def fit(X, y, lam, steps=30):
    """Newton's method, with a halved step whenever the loss would rise."""
    Z = np.column_stack([X, np.ones(len(X))])
    penalty = np.r_[np.full(X.shape[1], lam), 0.0]
    theta = np.zeros(Z.shape[1])
    for _ in range(steps):
        loss, gradient = loss_and_gradient(theta, X, y, lam)
        p = 1 / (1 + np.exp(-(Z @ theta)))
        # GAP: build the Hessian and solve for the Newton step
        hessian = (Z * (p * (1 - p))[:, None]).T @ Z + np.diag(penalty)
        step = np.linalg.solve(hessian, gradient)
        # END
        size = 1.0
        while loss_and_gradient(theta - size * step, X, y, lam)[0] > loss and size > 1e-8:
            size /= 2
        theta = theta - size * step
        if np.abs(size * step).max() < 1e-9:
            break
    return theta


# %% [markdown]
# Two checks that every researcher should make: compare the gradient with finite differences, and compare the fit with a trusted implementation. In scikit-learn, `C` is $1/\lambda$.

# %%
rng = np.random.default_rng(0)
Xs, ys = rng.normal(size=(60, 5)), (rng.random(60) < 0.5).astype(float)
theta = rng.normal(size=6)
numeric = np.array([(loss_and_gradient(theta + 1e-6 * e, Xs, ys, 2.0)[0] - loss_and_gradient(theta - 1e-6 * e, Xs, ys, 2.0)[0]) / 2e-6 for e in np.eye(6)])
assert np.allclose(numeric, loss_and_gradient(theta, Xs, ys, 2.0)[1], atol=1e-4), "The gradient doesn't match the loss. Is the penalty in both, and left out for the bias?"
theirs = LogisticRegression(C=1 / 2.0, tol=1e-10, max_iter=5000).fit(Xs, ys)
assert np.allclose(fit(Xs, ys, 2.0), np.r_[theirs.coef_[0], theirs.intercept_], atol=1e-4), "The gradient is right, but the fit isn't. Look at the Hessian."
print("Your gradient and your fit are both right.")

# %% [markdown]
# ## 3. Use it on real data
#
# First, the counts from 0.05 to 0.25 s after the pictures appear. Two rules protect the test trials:
#
# - **Scaling is learned on the training trials only**, and then applied to the test trials.
# - **The penalty is chosen inside the training trials**, with a second cross-validation. If you pick the penalty that gives the best test score, that score is no longer a test.
#
# We use *balanced accuracy*, the mean of the scores for left and right trials. Chance is then 50%, even if the mouse prefers one side.

# %%
def folds(y, k, rng):
    """Splits trials into k test sets with the same share of left and right."""
    label = np.empty(len(y), int)
    for side in (0, 1):
        i = rng.permutation(np.flatnonzero(y == side))
        label[i] = np.arange(len(i)) % k
    return [label == j for j in range(k)]


def balanced(y, guess):
    return np.mean([np.mean(guess[y == side] == side) for side in (0, 1)])


def train_and_guess(X, y, test, lam):
    # GAP: scale with the mean and spread of the training trials only, fit on them, and return True/False guesses for the test trials
    mean, spread = X[~test].mean(0), X[~test].std(0) + 1e-9
    model = LogisticRegression(C=1 / lam, max_iter=3000).fit((X[~test] - mean) / spread, y[~test])
    return model.predict((X[test] - mean) / spread)
    # END


LAMBDAS = [30, 300, 3000]


def nested_score(X, y, k=5, seed=0):
    rng = np.random.default_rng(seed)
    guess, chosen = np.empty(len(y)), []
    for test in folds(y, k, rng):
        Xt, yt = X[~test], y[~test]
        inner = folds(yt, 4, rng)
        # GAP: score every penalty in LAMBDAS by the inner folds, and keep the best one in lam
        scores = [np.mean([balanced(yt[f], train_and_guess(Xt, yt, f, l)) for f in inner]) for l in LAMBDAS]
        lam = LAMBDAS[int(np.argmax(scores))]
        # END
        chosen.append(lam)
        guess[test] = train_and_guess(X, y, test, lam)
    return balanced(y, guess), chosen


def window(a, b):
    return spikes[:, :, (time > a) & (time < b)].sum(2).T.astype(float)


early, chosen = nested_score(window(0.05, 0.25), choice)
print(f"0.05 to 0.25 s: {early:.1%} balanced accuracy. Penalties chosen: {chosen}")
baseline, _ = nested_score(window(-0.4, 0.0), choice)
print(f"before the pictures: {baseline:.1%}")

# %%
assert 0.55 < early < 0.8, "This is outside the range we expect. Are test trials left out of scaling and of choosing the penalty?"
assert baseline < 0.65, "Before the pictures appear, the score should be near chance. Is something leaking?"

# %% [markdown]
# ### Through time
#
# Slide a window of 100 ms over the trial. To see what chance looks like, repeat everything with shuffled choices. A shuffle keeps the data and breaks only the link that you claim.

# %%
centres = np.arange(-0.3, 1.21, 0.1)


def curve(y, seed):
    rng = np.random.default_rng(seed)
    test_sets = folds(y, 5, rng)
    out = []
    for c in centres:
        X, guess = window(c - 0.05, c + 0.05), np.empty(len(y))
        for test in test_sets:
            guess[test] = train_and_guess(X, y, test, 300)
        out.append(balanced(y, guess))
    return np.array(out)


real = curve(choice, 0)
null = np.array([curve(np.random.default_rng(100 + s).permutation(choice), s) for s in range(30)])

plt.figure(figsize=(7, 3.5))
plt.fill_between(centres, null.min(0), null.max(0), color="0.85", label="30 shuffles, lowest to highest")
plt.plot(centres, real, "o-", label="choice")
plt.axvline(0, color="k", lw=0.8)
plt.axvline(np.median(d["go"][turned]), color="k", ls=":", label="median go sound")
plt.xlabel("time from the pictures (s)"), plt.ylabel("balanced accuracy"), plt.legend(fontsize=8), plt.title("Real data: one session")
plt.show()

# %% [markdown]
# **Many tests at once.** You looked at 16 moments, so some would pass a 5% test by luck. Compare the *largest* score of each shuffled curve with the real scores. That controls the chance of even one false alarm across all moments.

# %%
# GAP: store the 95th percentile of the largest value of each shuffled curve in threshold
threshold = np.percentile(null.max(1), 95)
# END
print(f"threshold for all moments together: {threshold:.1%}")
print("moments above it:", np.round(centres[real > threshold], 1))

# %%
assert threshold > np.percentile(null, 95), "Take the largest value of each curve first, and then the percentile."

# %% [markdown]
# With only 30 shuffles, this threshold is rough. For a paper, use 1,000 or more.
#
# ## 4. Defend it
#
# "These cells encode the choice" is a tempting title. Here is the strongest objection: the stronger picture usually decides the choice. A cell that only sees the picture will also "predict" the choice.
#
# ### Attack 1: how far do you get from the pictures alone?

# %%
def score_fixed(X, y, seeds=5, lam=300):
    out = []
    for seed in range(seeds):
        guess = np.empty(len(y))
        for test in folds(y, 5, np.random.default_rng(seed)):
            guess[test] = train_and_guess(X, y, test, lam)
        out.append(balanced(y, guess))
    return np.mean(out)


pictures = score_fixed(contrast[:, None], choice, lam=1)
print(f"choice from the pictures alone: {pictures:.1%}")
print(f"choice from cells, 0.05 to 0.25 s: {score_fixed(window(0.05, 0.25), choice):.1%}")

# %% [markdown]
# The pictures alone beat the early cells. So the early score can't show a choice signal by itself.
#
# ### Attack 2: hold the pictures constant
#
# Keep the pictures fixed, and ask whether the cells still predict the choice. A direct way: shuffle the choices only *among trials with the same pictures*. This null distribution keeps everything that the pictures explain. Only a score above it is evidence for choice beyond the stimulus.

# %%
condition = 10 * d["left"][turned] + d["right"][turned]


def shuffle_within(y, groups, rng):
    """Shuffles y separately inside every group."""
    y = y.copy()
    # GAP: for every group, replace its values by a random permutation of them
    for g in np.unique(groups):
        i = np.flatnonzero(groups == g)
        y[i] = rng.permutation(y[i])
    # END
    return y


rng = np.random.default_rng(1)
test_shuffle = shuffle_within(choice, condition, rng)
assert all(test_shuffle[condition == g].sum() == choice[condition == g].sum() for g in np.unique(condition)), "Each group must keep its own choices."

for name, (a, b) in {"early, 0.05 to 0.25 s": (0.05, 0.25), "late, 0.3 to 0.5 s": (0.3, 0.5)}.items():
    X = window(a, b)
    observed = score_fixed(X, choice, 2)  # the same number of repeats as each shuffle, so that the comparison is fair
    within = np.array([score_fixed(X, shuffle_within(choice, condition, rng), 2) for _ in range(100)])
    p = (1 + np.sum(within >= observed)) / (1 + len(within))
    print(f"{name}: observed {observed:.1%}, same-picture shuffles {within.mean():.1%} (95% below {np.percentile(within, 95):.1%}), p = {p:.3f}")

# %% [markdown]
# Read the numbers with care. The shuffled scores are well above 50%. That is the part that the pictures explain. What counts is the gap between the observed score and *these* shuffles. With 100 shuffles, p can't be smaller than 1/101, or about 0.01.
#
# Did both windows pass? If only the late one did, then the honest claim is about the late window, however good the early score looked at first.
#
# ### Attack 3: which areas?
#
# Areas with more cells tend to win for that reason alone. Compare equal numbers of cells, drawn at random several times.

# %%
rng = np.random.default_rng(2)
X = window(0.3, 0.5)
for name in np.unique(area):
    cells = np.flatnonzero(area == name)
    if name == "root" or len(cells) < 40:
        continue
    # GAP: draw 40 of the cells without replacement, score them, and repeat 10 times. Store the scores in scores
    scores = [score_fixed(X[:, rng.choice(cells, 40, replace=False)], choice, 1) for _ in range(10)]
    # END
    print(f"{name:6} {len(cells):4} cells: {np.mean(scores):.1%} with 40 cells (spread over draws {np.std(scores):.1%})")

# %% [markdown]
# ## What this doesn't show
#
# - **One session of one mouse.** The unit that repeats is the mouse, not the trial. A claim about mice needs all ten. The notebook on grouped data shows how.
# - **Decoding is not use.** That you can read the choice here doesn't mean that the brain reads it here. Only an intervention tests that (Case 15).
# - **Movement.** After the wheel starts to turn, the activity may be about the turning. The original authors compared their recordings with movement onset for this reason.
# - **The spread over draws** says how much the choice of cells matters. It is not a confidence interval for a brain area.
#
# ## Your turn: write it up
#
# 1. Write a results paragraph of at most 120 words. Give the score, the null distribution you compared it with, the number of trials and cells, and the test.
# 2. Write one sentence that a critical reviewer would send you, and your answer.
# 3. Repeat the analysis on `session_Cori_2016-12-18.npz` *without changing any setting*. Report the result, whatever it is.
#
# **Further reading:** Steinmetz et al. (2019), above. Compare their decoding of choice with yours: what did they do about the stimulus?
