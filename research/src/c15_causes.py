# %% [markdown]
# # Case 15, research level: what would prove a cause?
#
# **Simulated data with a known truth, then real data.** Decoders and correlations can't tell you what a brain area *does*. You will see how each method fails, and design an experiment that doesn't.
#
# **Before you start:** Case 15 of the course, linear regression, and support unit 1.
#
# **By the end, you can**
# 1. derive the bias from a cause that you left out
# 2. show which variables you must adjust for, and which ones you must not
# 3. analyse a randomised perturbation, with its two classic traps
# 4. use an instrument, and tell when it is too weak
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


def ols(y, *columns):
    """Least squares with an intercept. Returns the weights of the columns."""
    return np.linalg.lstsq(np.column_stack([np.ones(len(y)), *columns]), y, rcond=None)[0][1:]


# %% [markdown]
# ## 1. The mathematics: the cause that you left out
#
# Area B truly follows $B=\beta A+\delta U+\varepsilon$, but nobody recorded $U$ (for example, how awake the animal is). You regress $B$ on $A$ alone. **Insert the truth into the least-squares formula**:
#
# $$\hat\beta \to \frac{\operatorname{Cov}(A,B)}{\operatorname{Var}(A)} = \beta+\delta\,\frac{\operatorname{Cov}(A,U)}{\operatorname{Var}(A)}.$$
#
# More data don't help: the estimate becomes *precisely wrong*.

# %%
def two_areas(n, beta, gamma, delta, rng):
    """U drives A with gamma and B with delta. A drives B with beta. All noise has variance 1."""
    U = rng.normal(size=n)
    A = gamma * U + rng.normal(size=n)
    return U, A, beta * A + delta * U + rng.normal(size=n)


rng = np.random.default_rng(0)
beta, gamma, delta = 0.0, 1.0, 0.8
# GAP: store the value that the estimate tends to, from the formula, in predicted. Var(A) is gamma squared + 1
predicted = beta + delta * gamma / (gamma**2 + 1)
# END
for n in (100, 10_000, 1_000_000):
    U, A, B = two_areas(n, beta, gamma, delta, rng)
    print(f"n = {n:9,}: estimate {ols(B, A)[0]:+.3f}, with U in the model {ols(B, A, U)[0]:+.3f}   (truth {beta}, predicted bias {predicted})")
assert abs(ols(B, A)[0] - predicted) < 0.01

# %% [markdown]
# ## 2. Adjusting for the wrong thing
#
# "Control for everything" is bad advice. A variable that is *caused by both* A and B (a **collider**) creates a link when you adjust for it. A variable *on the way* from A to B hides the effect that you look for.
#
# **Before you run this, write down which of the three rows will be right.**

# %%
n = 100_000
A, B = rng.normal(size=n), rng.normal(size=n)  # truly unrelated
movement = A + B + rng.normal(size=n)  # both areas make the animal move
A2 = rng.normal(size=n)
M = 0.8 * A2 + rng.normal(size=n)  # A2 acts on B2 through M only
B2 = 0.5 * M + rng.normal(size=n)
# GAP: store the weight of A for B, adjusted for movement, in collider. Store the weight of A2 for B2, adjusted for M, in blocked
collider = ols(B, A, movement)[0]
blocked = ols(B2, A2, M)[0]
# END
print(f"collider: truth 0, plain {ols(B, A)[0]:+.2f}, adjusted {collider:+.2f}")
print(f"mediator: truth {0.8 * 0.5:.2f}, plain {ols(B2, A2)[0]:+.2f}, adjusted {blocked:+.2f}")
assert abs(collider + 0.5) < 0.02 and abs(blocked) < 0.02

# %% [markdown]
# Selecting trials is a form of adjusting. If you analyse only trials *on which the mouse moved*, you condition on a collider, without any regression.
#
# ## 3. The experiment: switch cells off at random
#
# Plan: on random trials, light silences area A, and you measure the choice. With random assignment, $U$ can't differ between the groups on average, so the difference in means is the causal effect **of the light**.
#
# Two traps: the light itself may do something (heat, a visible flash), so you need control animals without the light-sensitive protein. And the unit is the animal, not the trial.

# %%
def perturbation(mice, trials, effect, light, rng, chance=0.3, wobble=0.3):
    """Correct choices of two groups of mice. effect acts only in the group that expresses the protein, and light in both. Effects are in log-odds.

    Returns a list of (group, laser on each trial, correct on each trial).
    """
    out = []
    for group in ("protein", "control"):
        for _ in range(mice):
            laser = rng.random(trials) < chance
            z = 1.2 + rng.normal(0, 0.4) + laser * (light + (group == "protein") * effect + rng.normal(0, wobble))
            out.append((group, laser, rng.random(trials) < 1 / (1 + np.exp(-z))))
    return out


def drop(laser, correct):
    """Change in log-odds of a correct choice with the laser, in one mouse."""
    # GAP: return log-odds with the laser minus log-odds without it. Add 0.5 to the number of right and wrong trials, so that nothing is divided by 0
    def odds(c):
        return np.log((c.sum() + 0.5) / ((~c).sum() + 0.5))

    return odds(correct[laser]) - odds(correct[~laser])
    # END


def analyse(data):
    """Returns two p-values: the trap (protein mice against zero, no controls) and the honest test (protein against control mice)."""
    d = {g: [drop(l, c) for k, l, c in data if k == g] for g in ("protein", "control")}
    # GAP: a one-sample t-test on the protein mice, and a two-sample t-test between the groups
    return stats.ttest_1samp(d["protein"], 0).pvalue, stats.ttest_ind(d["protein"], d["control"]).pvalue
    # END


rng = np.random.default_rng(1)
for name, effect, light in (("nothing happens", 0, 0), ("only the light matters", 0, -0.6), ("the area matters", -0.8, 0)):
    p = np.array([analyse(perturbation(6, 400, effect, light, rng)) for _ in range(400)])
    print(f"{name:24} finds an effect: without controls {np.mean(p[:, 0] < 0.05):.0%}, with controls {np.mean(p[:, 1] < 0.05):.0%}")
    if name == "only the light matters":
        assert np.mean(p[:, 0] < 0.05) > 0.4 and np.mean(p[:, 1] < 0.05) < 0.1

# %% [markdown]
# A common error: "significant in the protein mice, not significant in the controls, so there is a difference". The difference between "significant" and "not significant" isn't itself a test. Compare the groups directly.
#
# **And if it works?** Silencing A changes the choice, so A is *needed* in this moment, or something it feeds is. It isn't proof that the decision is made there: cutting the power also stops a radio, and the power cable doesn't compose the music.
#
# ## 4. When you can't randomise: an instrument
#
# An instrument $Z$ shifts $A$, touches $B$ only through $A$, and has nothing to do with $U$. Then $\hat\beta_{IV} = \operatorname{Cov}(Z,B)/\operatorname{Cov}(Z,A)$. **Show that $U$ cancels**: write out $\operatorname{Cov}(Z,B)=\beta\operatorname{Cov}(Z,A)+\delta\operatorname{Cov}(Z,U)$, and the last term is 0.

# %%
def instrument(n, strength, rng, leak=0.0):
    """Truth: beta = 0.5. leak is a forbidden direct path from Z to B."""
    Z, U = rng.normal(size=n), rng.normal(size=n)
    A = strength * Z + U + rng.normal(size=n)
    return Z, A, 0.5 * A + U + leak * Z + rng.normal(size=n)


def iv(Z, A, B):
    # GAP: return the instrumental variable estimate
    return np.cov(Z, B)[0, 1] / np.cov(Z, A)[0, 1]
    # END


print("truth 0.5              median   middle 90% of 500 experiments")
for name, strength, leak in (("strong instrument", 1.0, 0.0), ("weak instrument", 0.05, 0.0), ("strong, with a leak", 1.0, 0.3)):
    e = np.array([iv(*instrument(500, strength, rng, leak)) for _ in range(500)])
    print(f"{name:20} {np.median(e):7.2f}   {np.percentile(e, 5):6.2f} to {np.percentile(e, 95):.2f}")
print(f"plain regression     {np.median([ols(B, A)[0] for Z, A, B in (instrument(500, 1.0, rng) for _ in range(200))]):7.2f}")

# %% [markdown]
# A weak instrument gives wild answers, and drifts back towards the biased regression. A leak can't be seen in the data at all. You have to argue it away with knowledge of the experiment.
#
# ## 5. Real data: how much of a link between areas is shared state?
#
# In the session `Lederberg_2017-12-05`, correlate the activity of two visual areas from trial to trial. Then take away what both share with the pictures and with the rest of the brain.

# %%
d = np.load(fetch("session_Lederberg_2017-12-05.npz"))
time = d["start"] + 0.01 * (np.arange(200) + 0.5)
counts = d["spikes"][:, :, (time > 0.05) & (time < 0.45)].sum(2).astype(float)
active = counts.mean(1) > 0.2  # cells that hardly fire have no spread to scale by
activity = {a: stats.zscore(np.sqrt(counts[active & (d["area"] == a)]), axis=1).mean(0) for a in ("VISp", "VISam", "SUB", "DG")}
pictures = [d["left"], d["right"], np.sqrt(d["left"]), np.sqrt(d["right"])]
trial = np.arange(counts.shape[1])


def leftover(y, *known):
    """What remains of y after a regression on the known variables."""
    # GAP: return y minus its least-squares prediction from the known variables and an intercept
    X = np.column_stack([np.ones(len(y)), *known])
    return y - X @ np.linalg.lstsq(X, y, rcond=None)[0]
    # END


steps = {"nothing": [np.zeros(len(trial))], "the pictures": pictures, "pictures and slow drift": [*pictures, trial, trial**2], "also SUB and DG": [*pictures, trial, trial**2, activity["SUB"], activity["DG"]]}
for name, known in steps.items():
    r = np.corrcoef(leftover(activity["VISp"], *known), leftover(activity["VISam"], *known))[0, 1]
    print(f"VISp and VISam, after taking away {name}: r = {r:.2f}")

# %% [markdown]
# Whatever remains isn't "the connection". There may be other common causes that nobody recorded, and SUB or DG could be *colliders*, in which case the last row is a mistake. The recording can't tell you which. Only a perturbation could.
#
# ## Your turn: write it up
#
# 1. You decoded the choice in Case 8. Design the perturbation that would test whether those cells are used: the area, the moment, the control group, the unit, the number of mice (use `perturbation` to work it out), and the result that would prove you wrong.
# 2. Draw the diagram of causes that you assume for part 5. Which arrow are you least sure of?
# 3. Read Jonas and Kording (2017), *PLOS Computational Biology* 13, e1005268, who study a microprocessor with the methods of neuroscience. Which of their results worries you most about your own work?
