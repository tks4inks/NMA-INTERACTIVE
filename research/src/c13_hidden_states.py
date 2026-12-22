# %% [markdown]
# # Case 13, research level: hidden states, from noise to the brain
#
# **Simulated data, then real data.** A brain signal is noisy, but what lies behind it changes slowly or in jumps. You will write the two classic tools for this, and use one to ask whether a real population switches between states.
#
# **Before you start:** Case 13 of the course, matrices, and Case 12 at research level.
#
# **By the end, you can**
# 1. derive and write a Kalman filter with matrices, and test it by its own error bars
# 2. write the forward-backward algorithm without numbers that vanish
# 3. learn all parameters of a hidden Markov model with expectation maximisation (EM)
# 4. test whether discrete states exist, or were put there by the model
#
# **Data:** Steinmetz et al. (2019), [DANDI 000017](https://dandiarchive.org/dandiset/000017), CC BY 4.0.

# %%
from pathlib import Path
from urllib.request import urlretrieve

import matplotlib.pyplot as plt
import numpy as np
from scipy.special import gammaln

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
# ## 1. The Kalman filter
#
# $$z_t = Az_{t-1}+q_t,\; q_t\sim N(0,Q)\qquad\qquad x_t = Hz_t+r_t,\; r_t\sim N(0,R).$$
#
# Suppose that yesterday's belief is $N(\hat z,P)$. **Predict** by pushing it through the dynamics:
#
# $$\hat z^- = A\hat z,\qquad P^- = APA^\top+Q.$$
#
# **Correct**: $z$ and $x$ are jointly Gaussian, so use the rule for conditioning a Gaussian:
#
# $$K = P^-H^\top(HP^-H^\top+R)^{-1},\quad \hat z=\hat z^-+K(x-H\hat z^-),\quad P=(I-KH)P^-.$$
#
# With one dimension, $K = P^-/(P^-+R)$. This is the weight $w$ of Case 12, computed afresh at every step.
#
# **Question for you.** $P$ and $K$ never use the data $x$. What does that mean?
#
# <details><summary>Answer</summary>How sure the filter is depends only on the model, and it can be worked out before the experiment. So the filter can't notice by itself that its model is wrong. That is why you must test its error bars.</details>

# %%
def kalman(x, A, H, Q, R, z0, P0):
    """Returns the estimates, their covariances, and the standardised surprise of each reading."""
    z, P, out, covs, surprise = z0, P0, [], [], []
    for reading in x:
        # GAP: predict z and P
        z, P = A @ z, A @ P @ A.T + Q
        # END
        S = H @ P @ H.T + R
        miss = reading - H @ z
        surprise.append(miss @ np.linalg.solve(S, miss))
        # GAP: compute the gain K, then correct z and P
        K = P @ H.T @ np.linalg.inv(S)
        z, P = z + K @ miss, (np.eye(len(z)) - K @ H) @ P
        # END
        out.append(z), covs.append(P)
    return np.array(out), np.array(covs), np.array(surprise)


dt = 0.1
A = np.array([[1, dt], [0, 0.98]])  # place and speed
H = np.array([[1.0, 0.0]])  # only the place is measured
Q, R = np.diag([1e-4, 0.05]), np.array([[1.0]])
rng = np.random.default_rng(0)
z = np.zeros((600, 2))
for t in range(1, 600):
    z[t] = A @ z[t - 1] + rng.multivariate_normal([0, 0], Q)
x = z @ H.T + rng.normal(0, 1, (600, 1))
est, cov, surprise = kalman(x, A, H, Q, R, np.zeros(2), np.eye(2))
print(f"error of the readings {np.std(x[:, 0] - z[:, 0]):.2f}, of the filter {np.std(est[:, 0] - z[:, 0]):.2f}. It also estimates the speed, which nobody measured: error {np.std(est[:, 1] - z[:, 1]):.2f} (spread of the speed {z[:, 1].std():.2f})")
inside = np.mean(np.abs(est[:, 0] - z[:, 0]) < 1.96 * np.sqrt(cov[:, 0, 0]))
print(f"truth inside the 95% band: {inside:.0%}.  Mean standardised surprise: {surprise.mean():.2f} (1 if the model is right)")
assert 0.85 < inside < 1.0 and 0.8 < surprise.mean() < 1.2, "Something is off in the gain or in the covariances."

# %%
print("filter told the wrong noise:")
for factor in (0.1, 1, 10):
    e, c, s = kalman(x, A, H, Q, R * factor, np.zeros(2), np.eye(2))
    print(f"  R x {factor}: error {np.std(e[:, 0] - z[:, 0]):.2f}, inside the band {np.mean(np.abs(e[:, 0] - z[:, 0]) < 1.96 * np.sqrt(c[:, 0, 0])):.0%}, surprise {s.mean():.2f}")

# %% [markdown]
# In real data, you can't see the truth, but you can always see the surprise. If its mean is far from 1, don't trust the band.
#
# ## 2. Jumps: a hidden Markov model with Poisson spikes
#
# Now the state $k_t$ is one of $K$ modes. It switches with the matrix $T_{jk}=P(k_t=k\mid k_{t-1}=j)$, and each cell $c$ fires with rate $\lambda_{kc}$. The forward pass collects the past, and the backward pass the future:
#
# $$\alpha_t(k)=p(x_t\mid k)\sum_j\alpha_{t-1}(j)T_{jk},\qquad \beta_t(j)=\sum_kT_{jk}\,p(x_{t+1}\mid k)\,\beta_{t+1}(k),\qquad \gamma_t(k)\propto\alpha_t(k)\beta_t(k).$$
#
# These are products of hundreds of small numbers, so they vanish. Work with logarithms, and add with `logsumexp`.

# %%
def logsumexp(a, axis=None):
    """log(sum(exp(a))) without overflow. SciPy has one too, but this short one is faster in long loops."""
    top = a.max(axis=axis, keepdims=True)
    return np.log(np.exp(a - top).sum(axis=axis)) + (top.item() if axis is None else top.squeeze(axis))


def log_poisson(x, rates):
    """x is time x cells, rates is states x cells. Returns the log-likelihood, time x states."""
    # GAP: return the sum over cells of x log(rate) - rate - log(x!). gammaln(x + 1) is log(x!)
    return x @ np.log(rates).T - rates.sum(1) - gammaln(x + 1).sum(1)[:, None]
    # END


def forward_backward(L, logT, log0):
    """L is time x states. Returns the log-likelihood, gamma (time x states), and the summed chances of each switch (states x states)."""
    n, K = L.shape
    a, b = np.empty((n, K)), np.zeros((n, K))
    a[0] = log0 + L[0]
    for t in range(1, n):
        # GAP: the forward step in logarithms
        a[t] = L[t] + logsumexp(a[t - 1][:, None] + logT, axis=0)
        # END
    for t in range(n - 2, -1, -1):
        # GAP: the backward step in logarithms
        b[t] = logsumexp(logT + L[t + 1] + b[t + 1], axis=1)
        # END
    total = logsumexp(a[-1])
    pairs = np.exp(a[:-1, :, None] + logT + (L[1:] + b[1:])[:, None, :] - total).sum(0)
    return total, np.exp(a + b - total), pairs


# compare with adding up every possible path of a very short recording
from itertools import product

rng = np.random.default_rng(1)
L, T = rng.normal(size=(5, 2)), np.array([[0.9, 0.1], [0.3, 0.7]])
total, gamma, _ = forward_backward(L, np.log(T), np.log([0.5, 0.5]))
paths = list(product(range(2), repeat=5))
weights = np.array([np.log(0.5) + L[0, p[0]] + sum(np.log(T[p[t - 1], p[t]]) + L[t, p[t]] for t in range(1, 5)) for p in paths])
assert np.isclose(total, logsumexp(weights)), "The total should equal the sum over all 32 paths."
assert np.allclose(gamma[:, 1], [np.exp(weights - total) @ [p[t] for p in paths] for t in range(5)]), "The forward pass is right, but the backward pass isn't."

# %% [markdown]
# ## 3. Learn the parameters with EM
#
# If you knew the states, the best rates would be averages. You don't, so use the chances $\gamma$ as weights:
#
# $$\lambda_{kc}=\frac{\sum_t\gamma_t(k)x_{tc}}{\sum_t\gamma_t(k)},\qquad T_{jk}=\frac{\sum_t\xi_t(j,k)}{\sum_{k'}\sum_t\xi_t(j,k')}.$$
#
# Repeat both steps. The likelihood can't fall, **which is a free test of your code**. It can stop at a local optimum, so start several times.

# %%
def fit_hmm(trials, K, steps=40, starts=3, seed=0):
    """trials is a list of time x cells arrays. Returns the best (log-likelihood, rates, T, start)."""
    rng, best, everything = np.random.default_rng(seed), None, np.concatenate(trials)
    for _ in range(starts):
        rates = everything.mean(0) * rng.uniform(0.6, 1.4, (K, everything.shape[1])) + 1e-3
        T, p0, history = np.full((K, K), 0.1 / max(K - 1, 1)) + np.eye(K) * (0.9 - 0.1 / max(K - 1, 1)), np.full(K, 1 / K), []
        T /= T.sum(1, keepdims=True)
        for _ in range(steps):
            total, top, bottom, switches, first = 0.0, 0.0, 0.0, 0.0, 0.0
            for x in trials:
                ll, gamma, pairs = forward_backward(log_poisson(x, rates), np.log(T), np.log(p0))
                total, top, bottom, switches, first = total + ll, top + gamma.T @ x, bottom + gamma.sum(0), switches + pairs, first + gamma[0]
            # GAP: the M-step. Update rates (add 1e-3 so that no rate is 0), T and p0
            rates = top / bottom[:, None] + 1e-3
            T = (switches + 1e-3) / (switches + 1e-3).sum(1, keepdims=True)
            p0 = (first + 1e-3) / (first + 1e-3).sum()
            # END
            history.append(total)
        assert np.all(np.diff(history) > -0.5), "The likelihood fell. Look for an error in the M-step."
        if best is None or total > best[0]:
            best = (total, rates, T, p0)
    return best


def score(trials, model):
    return sum(forward_backward(log_poisson(x, model[1]), np.log(model[2]), np.log(model[3]))[0] for x in trials)


rng = np.random.default_rng(2)
true_rates, true_T = rng.gamma(2, 0.3, (3, 20)), np.full((3, 3), 0.025) + np.eye(3) * 0.925
trials = []
for _ in range(30):
    k, x = rng.integers(3), []
    for _ in range(60):
        k = rng.choice(3, p=true_T[k])
        x.append(rng.poisson(true_rates[k]))
    trials.append(np.array(x))
scores = {K: score(trials[20:], fit_hmm(trials[:20], K)) for K in (1, 2, 3, 4, 5)}
print("Simulated data with 3 states. Score on hidden trials:", {K: round(v - scores[1]) for K, v in scores.items()})
assert max(scores, key=scores.get) in (3, 4) and scores[3] - scores[2] > 50

# %% [markdown]
# ## 4. Real data: does the population jump between states?
#
# The 60 most active cells of one session, in steps of 50 ms, from 0.5 s before the pictures to 1.5 s after them.

# %%
d = np.load(fetch("session_Cori_2016-12-18.npz"))
spikes = d["spikes"][np.argsort(-d["spikes"].mean((1, 2)))[:60]].astype(float)
binned = spikes.reshape(60, spikes.shape[1], 40, 5).sum(3).transpose(1, 2, 0)  # trials x time x cells
order = np.random.default_rng(0).permutation(len(binned))
train, test = [binned[i] for i in order[:80]], [binned[i] for i in order[80:120]]
real = {K: score(test, fit_hmm(train, K, steps=20, starts=1)) for K in (1, 2, 4, 6, 8)}
steps = 40 * len(test)
print("real data, gain on hidden trials over one state, in bits for each time step:", {K: round((v - real[1]) / np.log(2) / steps, 2) for K, v in real.items()})

# %% [markdown]
# Many papers would stop here: "the population passes through discrete states". The next step decides whether that holds.
#
# ## 5. Defend it: states from data that have none
#
# Make data in which the rates **drift smoothly**. No jumps, no states. Then ask the same question.

# %%
def smooth_data(like, taste, rng):
    """Poisson spikes with the same mean rates as `like`. A slow, common wave moves all cells smoothly.

    taste says how strongly, and in which direction, each cell follows the wave."""
    mean, out = np.concatenate(like).mean(0), []
    for x in like:
        w = np.zeros(len(x))
        w[0] = rng.normal()
        for t in range(1, len(x)):
            # GAP: an autoregressive walk. Keep 0.95 of the last value, and add noise so that the variance stays 1
            w[t] = 0.95 * w[t - 1] + np.sqrt(1 - 0.95**2) * rng.normal()
            # END
        out.append(rng.poisson(mean * np.exp(np.outer(w, taste) - taste**2 / 2)).astype(float))
    return out


rng = np.random.default_rng(5)
taste = rng.normal(0, 0.5, train[0].shape[1])
fake_train, fake_test = smooth_data(train, taste, rng), smooth_data(test, taste, rng)
fake = {K: score(fake_test, fit_hmm(fake_train, K, steps=20, starts=1)) for K in (1, 2, 4, 6)}
print("smooth data without states, the same gain:", {K: round((v - fake[1]) / np.log(2) / steps, 2) for K, v in fake.items()})
assert fake[4] > fake[1]

# %% [markdown]
# The model with several states wins there too, although no state exists. It cuts a smooth path into pieces, as a staircase follows a ramp. So a better score than one state is **not** evidence for jumps. A fair test pits the jumping model against one that moves smoothly, on the same hidden trials.
#
# ## Your turn: write it up
#
# 1. Write the claim about the real data that you *can* defend, in at most 60 words.
# 2. Build the smooth rival: a linear dynamical system on square-rooted counts, with your Kalman filter. Predict the next time step with both models, and compare.
# 3. Read Latimer and colleagues (2015), *Science* 349, 184-187, on steps and ramps in single trials, and the replies to it. What did the two sides disagree about?
