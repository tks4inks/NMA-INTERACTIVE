# %% [markdown]
# # Case 4, research level: a decision model, against its theory
#
# **Simulated data, then real choices.** The drift diffusion model turns noisy evidence into a choice and a reaction time. You will derive its predictions, test your simulation against them, and ask whether mice behave as it says.
#
# **Before you start:** Case 4 of the course, and support unit 1.
#
# **By the end, you can**
# 1. derive the mean and variance of a random walk with a leak
# 2. derive the accuracy of a drift diffusion model from a martingale
# 3. measure and correct the error of a discrete simulation
# 4. test a model by a prediction that it can fail
#
# **Data:** Steinmetz et al. (2019), [DANDI 000017](https://dandiarchive.org/dandiset/000017), CC BY 4.0.

# %%
from pathlib import Path
from urllib.request import urlretrieve

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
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
# ## 1. The mathematics of a leaky walk
#
# The Ornstein-Uhlenbeck process is $dx = -\frac{x}{\tau}dt + s\,dW$. In a small step $\Delta$, the noise $dW$ has variance $\Delta$, **so its standard deviation is $\sqrt\Delta$**. Forgetting the root is the most common error in such simulations: the results then depend on the step.
#
# **Derive the variance.** Multiply by $x$, average, and use Itô's rule $d(x^2) = 2x\,dx + s^2dt$:
#
# $$\frac{d}{dt}E[x^2] = -\frac{2}{\tau}E[x^2] + s^2 \;\Rightarrow\; E[x^2](t) = \frac{s^2\tau}{2}\left(1 - e^{-2t/\tau}\right).$$
#
# Without the leak ($\tau\to\infty$), it grows as $s^2t$ for ever.

# %%
def leaky_walk(tau, s, T, dt, walkers, seed=0):
    """Returns the places of all walkers at every step, steps x walkers. They start at 0."""
    rng = np.random.default_rng(seed)
    x = np.zeros((int(round(T / dt)) + 1, walkers))
    for k in range(len(x) - 1):
        # GAP: take one Euler-Maruyama step: the leak times dt, and noise with the right standard deviation
        x[k + 1] = x[k] - x[k] / tau * dt + s * np.sqrt(dt) * rng.normal(size=walkers)
        # END
    return x


tau, s = 0.2, 1.5
for dt in (0.02, 0.005):
    x = leaky_walk(tau, s, 1.0, dt, 4000)
    t = dt * np.arange(len(x))
    theory = s**2 * tau / 2 * (1 - np.exp(-2 * t / tau))
    print(f"dt = {dt}: variance at 1 s {x[-1].var():.3f}, theory {theory[-1]:.3f}")
    assert abs(x[-1].var() / theory[-1] - 1) < 0.15, "The variance should not depend on dt. Is the noise scaled with the square root of dt?"

# %% [markdown]
# ## 2. The drift diffusion model
#
# Evidence starts at 0 and moves as $dx = v\,dt + s\,dW$. It stops at $+a$ (say "right") or $-a$ (say "left").
#
# **Derive the accuracy.** Look for a function of $x$ whose average never changes. Try $M = e^{-kx}$. By Itô's rule, its drift is $(-kv + \tfrac12k^2s^2)M$, which is 0 for $k = 2v/s^2$. So the average of $M$ at the end equals its start, 1:
#
# $$P_+e^{-ka} + (1-P_+)e^{ka} = 1 \;\Rightarrow\; P_+ = \frac{1}{1+e^{-2va/s^2}}.$$
#
# The same trick with $x - vt$ gives the mean time: $E[T] = \dfrac{E[x_T]}{v} = \dfrac{a}{v}\tanh\!\left(\dfrac{va}{s^2}\right)$.
#
# The accuracy is a **logistic function of the drift**. So if drift grows in proportion to contrast, the choices follow the logistic curve of Case 2, now with a mechanism behind it.

# %%
def p_plus(v, a, s=1.0):
    # GAP: return the chance to end at +a
    return 1 / (1 + np.exp(-2 * v * a / s**2))
    # END


def mean_time(v, a, s=1.0):
    # GAP: return the mean time for v other than 0
    return a / v * np.tanh(v * a / s**2)
    # END


def ddm(v, a, s=1.0, dt=0.001, trials=4000, limit=20.0, seed=0):
    """Returns the choices (+1 or -1) and the times."""
    rng = np.random.default_rng(seed)
    x, time, choice = np.zeros(trials), np.full(trials, np.nan), np.zeros(trials)
    running = np.arange(trials)
    for k in range(1, int(limit / dt)):
        x[running] += v * dt + s * np.sqrt(dt) * rng.normal(size=len(running))
        done = np.abs(x[running]) >= a
        time[running[done]], choice[running[done]] = k * dt, np.sign(x[running[done]])
        running = running[~done]
        if not len(running):
            break
    return choice, time


for v in (0.5, 1.0, 2.0):
    c, rt = ddm(v, 1.0)
    print(f"v = {v}: accuracy {np.mean(c > 0):.3f} (theory {p_plus(v, 1.0):.3f}), mean time {rt.mean():.3f} (theory {mean_time(v, 1.0):.3f})")

# %% [markdown]
# ### A small error that doesn't go away with more trials
#
# The simulated times are a bit too long. Between two steps, the real path can touch the bound and come back, and the simulation doesn't see it. The error shrinks like $\sqrt{dt}$, so it dies slowly. A known correction moves the bounds inwards by $0.583\,s\sqrt{dt}$ (Siegmund's correction).

# %%
v, a = 1.0, 1.0
for dt in (0.02, 0.005, 0.00125):
    plain = ddm(v, a, dt=dt, trials=20000, seed=1)[1].mean()
    # GAP: simulate again with the corrected bound, and store the mean time in corrected
    corrected = ddm(v, a - 0.583 * np.sqrt(dt), dt=dt, trials=20000, seed=1)[1].mean()
    # END
    print(f"dt = {dt}: error {plain - mean_time(v, a):+.4f} s, with correction {corrected - mean_time(v, a):+.4f} s")
assert abs(corrected - mean_time(v, a)) < 0.02

# %% [markdown]
# ## 3. A prediction that can fail
#
# In this simple model, correct and wrong choices **take equally long on average**. You can derive it: weight each path by $e^{kx}$, and paths to the lower bound turn into paths to the upper one, with the same times. Check it in the simulation, and then in mice.

# %%
c, rt = ddm(1.0, 1.0, trials=20000, seed=2)
print(f"Simulated data: correct {rt[c > 0].mean():.3f} s, wrong {rt[c < 0].mean():.3f} s")
assert abs(rt[c > 0].mean() - rt[c < 0].mean()) < 0.04

t = pd.read_csv(fetch("choices.csv"))
t["d"] = t.right - t.left
t = t[(t.included == 1) & (t.choice != 0) & (t.d != 0) & (t.reaction > 0)].copy()
t["strength"], t["correct"] = t.d.abs(), (np.sign(t.d) == t.choice).astype(int)
by_strength = t.groupby(["mouse", "strength"]).agg(accuracy=("correct", "mean"), rt=("reaction", "median"), n=("correct", "size"))
summary = by_strength.groupby("strength").mean().round(3)
print("Real data, mean over mice:"), print(summary[["accuracy", "rt"]])

# GAP: for each mouse, the median reaction of wrong trials minus that of correct trials, at the same strength. Average over strengths with at least 5 wrong trials. Store one number for each mouse in gap
g = t.groupby(["mouse", "strength", "correct"]).reaction.agg(["median", "size"]).unstack()
enough = g["size"][0] >= 5
gap = (g["median"][0] - g["median"][1])[enough].groupby("mouse").mean()
# END
print("wrong minus correct, for each mouse (s):", gap.round(3).to_dict())
print(f"mean {gap.mean():+.3f} s, p = {stats.ttest_1samp(gap, 0).pvalue:.3f}, n = {len(gap)} mice")

# %% [markdown]
# Read both results. Do accuracy and speed change with the strength of the evidence, as the model says? Do errors take as long as correct choices?
#
# If errors are slower, the usual repair is a drift that varies from trial to trial. If they are faster, a starting point that varies. Each repair adds a parameter, so it needs its own test.
#
# ## 4. Defend it
#
# **Attack 1: these aren't free reaction times.** The mouse had to wait for a go sound, which came some time after the pictures. By then, it may have decided already. So the time from the go sound isn't the decision time of the model. Look at how many reactions are too fast for a decision that starts at the go sound.

# %%
for limit in (0.05, 0.1, 0.15):
    print(f"reactions under {limit * 1000:.0f} ms after the go sound: {np.mean(t.reaction < limit):.0%}")

# %% [markdown]
# **Attack 2: would another model make the same predictions?** Give the evidence a leak, $dx = (v - x/\tau)dt + s\,dW$, and see how far accuracy and time can tell the two apart.

# %%
def leaky_ddm(v, a, tau, dt=0.002, trials=6000, limit=30.0, seed=0):
    rng = np.random.default_rng(seed)
    x, time, choice, running = np.zeros(trials), np.full(trials, np.nan), np.zeros(trials), np.arange(trials)
    for k in range(1, int(limit / dt)):
        # GAP: add the drift, the leak and the noise to x[running]
        x[running] += (v - x[running] / tau) * dt + np.sqrt(dt) * rng.normal(size=len(running))
        # END
        done = np.abs(x[running]) >= a
        time[running[done]], choice[running[done]] = k * dt, np.sign(x[running[done]])
        running = running[~done]
        if not len(running):
            break
    return choice, time


print("drift  plain: accuracy, time   leaky with a lower bound: accuracy, time")
for v in (0.25, 0.5, 1.0, 2.0):
    c1, t1 = ddm(v, 1.0, dt=0.002, trials=6000)
    c2, t2 = leaky_ddm(v, 0.85, 1.0)
    print(f"{v:5}  {np.mean(c1 > 0):.2f}, {np.nanmean(t1):.2f}               {np.mean(c2 > 0):.2f}, {np.nanmean(t2):.2f}")

# %% [markdown]
# The two models give similar numbers. So a good fit to accuracy and mean time doesn't show that evidence is collected without loss. An experiment that separates them would control the *timing* of the evidence, for example with short pulses early or late.
#
# ## Your turn: write it up
#
# 1. In at most 100 words, say what the mouse data show about this model, and what they can't show because of the go sound.
# 2. Add a drift that varies between trials, with standard deviation $\eta$. Show by simulation what it does to the times of errors.
# 3. Read Gold and Shadlen (2007), *Annual Review of Neuroscience* 30, 535-574. Which of their arguments for the model would the leaky model also pass?
