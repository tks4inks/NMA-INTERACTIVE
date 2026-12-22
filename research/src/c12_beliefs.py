# %% [markdown]
# # Case 12, research level: is this mind Bayesian?
#
# **Simulated data.** "Behaviour is Bayesian" is an easy claim to make and a hard one to test. You will build an ideal observer, fit it and its rivals to the same responses, and find out what an experiment must contain to tell them apart.
#
# **Before you start:** Case 12 of the course, Gaussian integrals, and Case 2 at research level.
#
# **By the end, you can**
# 1. derive the posterior for Gaussian prior and likelihood, and the *distribution of responses* that follows
# 2. fit an observer to responses, without confusing the subject's knowledge with yours
# 3. compare rival observers fairly, and test whether your experiment can separate them
#
# %%
import matplotlib.pyplot as plt
import numpy as np
from scipy import stats
from scipy.optimize import minimize

np.set_printoptions(legacy="1.25")  # prints 0.5 and not np.float64(0.5)

# %% [markdown]
# ## 1. The mathematics
#
# On each trial, the true place is $s$. The subject only gets a noisy measurement $x\sim N(s,\sigma^2)$, and believes that places come from $N(\mu_p,\sigma_p^2)$. Multiply prior and likelihood, and **complete the square** in $s$:
#
# $$p(s\mid x)\propto \exp\!\Big[-\tfrac{(x-s)^2}{2\sigma^2}-\tfrac{(s-\mu_p)^2}{2\sigma_p^2}\Big] = N\big(w x+(1-w)\mu_p,\; w\sigma^2\big),\qquad w=\frac{\sigma_p^2}{\sigma_p^2+\sigma^2}.$$
#
# With a squared-error cost, the best answer is the posterior mean, $\hat s = wx+(1-w)\mu_p$.
#
# **The step that is often forgotten:** you, the experimenter, don't see $x$. You know $s$, and see the response $r=\hat s+\text{motor noise}$. So average over all $x$ that the subject may have had. Everything is Gaussian, so
#
# $$r\mid s \sim N\big(ws+(1-w)\mu_p,\; w^2\sigma^2+\sigma_m^2\big).$$
#
# The *variance of the responses* is $w^2\sigma^2$, not the posterior variance $w\sigma^2$. A Bayesian subject is **biased** and **less variable** than its own measurements.

# %%
def posterior(x, sigma, mu_p, sigma_p):
    """Mean and variance of the posterior."""
    # GAP: compute the weight w, then return the posterior mean and the posterior variance
    w = sigma_p**2 / (sigma_p**2 + sigma**2)
    return w * x + (1 - w) * mu_p, w * sigma**2
    # END


grid = np.linspace(-30, 30, 6001)
brute = stats.norm.pdf(4, grid, 2) * stats.norm.pdf(grid, 1, 3)
brute /= brute.sum()
m, v = posterior(4, 2, 1, 3)
assert np.isclose(m, np.sum(grid * brute), atol=1e-3) and np.isclose(v, np.sum((grid - m) ** 2 * brute), atol=1e-3), "Your formula differs from multiplying the two curves on a grid."

# %% [markdown]
# ## 2. Build it: an experiment with rivals
#
# The subject sees faint and clear pictures (two values of $\sigma$). Rivals:
#
# - **Bayes**: weighs by reliability, so $w$ follows from $\sigma$ and $\sigma_p$ in both conditions
# - **no prior**: $w=1$, so it reports the measurement
# - **fixed pull**: always moves the same share towards the middle, whatever the noise
# - **switching**: on each trial, takes either the measurement or the middle of the prior, with chances that depend on reliability. On average it is as biased as Bayes, but its responses have two humps

# %%
S = np.array([1.5, 4.0])  # noise of clear and faint pictures. The subject knows it, and here, so do we
MODELS = {"Bayes": 2, "no prior": 1, "fixed pull": 2, "switching": 2}  # number of parameters


def weight(model, v, sigma):
    if model in ("Bayes", "switching"):
        sp = np.exp(v[1])
        return sp**2 / (sp**2 + sigma**2)
    return np.ones_like(sigma) if model == "no prior" else np.full_like(sigma, 1 / (1 + np.exp(-v[1])))


def loglik(model, v, s, cond, r):
    """Log-likelihood of every response. v[0] is the log of the motor noise. The prior is centred on 0."""
    sigma, motor = S[cond], np.exp(v[0])
    w = weight(model, v, sigma)
    if model == "switching":
        # GAP: a mixture. With chance w, the response is the measurement plus motor noise. With chance 1 - w, it is 0 plus motor noise. Return the log of the sum
        return np.log(w * stats.norm.pdf(r, s, np.sqrt(sigma**2 + motor**2)) + (1 - w) * stats.norm.pdf(r, 0, motor) + 1e-300)
        # END
    # GAP: return the log-density of r from the formula in part 1, with a prior mean of 0
    return stats.norm.logpdf(r, w * s, np.sqrt(w**2 * sigma**2 + motor**2))
    # END


def simulate(model, v, T, rng, spread=4.0):
    s, cond = rng.normal(0, spread, T), rng.integers(0, 2, T)
    x = s + S[cond] * rng.normal(size=T)
    w = weight(model, v, S[cond])
    centre = np.where(rng.random(T) < w, x, 0.0) if model == "switching" else w * x
    return s, cond, centre + np.exp(v[0]) * rng.normal(size=T)


def fit(model, s, cond, r):
    start = np.array([0.0, np.log(4.0) if model != "fixed pull" else 0.5])[: MODELS[model]]
    return minimize(lambda v: -loglik(model, v, s, cond, r).sum(), start, method="L-BFGS-B", bounds=[(-4, 3), (-4, 5)][: len(start)])


rng = np.random.default_rng(0)
truth = np.array([np.log(0.8), np.log(4.0)])
s, cond, r = simulate("Bayes", truth, 4000, rng)
for c, name in enumerate(("clear", "faint")):
    k = cond == c
    slope = np.polyfit(s[k], r[k], 1)[0]
    print(f"{name}: slope of response on truth {slope:.2f}, formula {posterior(1.0, S[c], 0, 4.0)[0]:.2f}")
found = fit("Bayes", s, cond, r).x
assert np.allclose(found, truth, atol=0.12), "The fit should recover the true parameters from 4,000 trials."

# %% [markdown]
# ## 3. Can the experiment tell them apart?
#
# Compare by cross-validated log-likelihood. Simulate from each observer, fit all four, and count the winners.

# %%
def held_out(model, s, cond, r, k=4):
    """Mean log-likelihood for each trial that the fit has not seen."""
    fold, total = np.arange(len(s)) % k, 0.0
    for f in range(k):
        # GAP: fit on the trials outside fold f, and add the log-likelihood of the trials in fold f to total
        out = fold == f
        v = fit(model, s[~out], cond[~out], r[~out]).x
        total += loglik(model, v, s[out], cond[out], r[out]).sum()
        # END
    return total / len(s)


TRUE = {"Bayes": truth, "no prior": truth[:1], "fixed pull": np.array([np.log(0.8), 0.5]), "switching": truth}


def confusion(T, repeats=20):
    names, rng = list(MODELS), np.random.default_rng(1)
    M = np.zeros((4, 4))
    for i, true in enumerate(names):
        for _ in range(repeats):
            data = simulate(true, TRUE[true], T, rng)
            M[i, int(np.argmax([held_out(m, *data) for m in names]))] += 1 / repeats
    return M


print("rows: true observer, columns: winner", list(MODELS))
for T in (60, 300):
    M = confusion(T)
    print(f"{T} trials:"), print(M.round(2))
assert np.diag(M).mean() > 0.75

# %% [markdown]
# ### What the design contributes
#
# Take the faint pictures away, so that there is only one level of noise. What can still be told apart? **Work it out from the formula before you run it.**

# %%
rng = np.random.default_rng(4)
s, cond, r = simulate("Bayes", truth, 600, rng)
only = cond == 0
print("held-out score of each observer. True observer: Bayes")
for name, k in {"two noise levels": np.ones(600, bool), "one noise level": only}.items():
    print(f"  {name}:", {m: round(held_out(m, s[k], cond[k], r[k]), 4) for m in MODELS})
# GAP: with one noise level only, what is the largest difference between "Bayes" and "fixed pull"? Store it in difference
difference = abs(held_out("Bayes", s[only], cond[only], r[only]) - held_out("fixed pull", s[only], cond[only], r[only]))
# END
assert difference < 0.005, "With one noise level, the two observers make the same predictions."

# %% [markdown]
# With one level of noise, "Bayes" and "fixed pull" are the same model with different names. No number of trials can separate them. **Only a better design can.**
#
# ## 4. Defend it
#
# **Attack: the subject may hold a mistaken prior.** We fitted $\sigma_p$ and didn't fix it to the true spread of places. A subject who combines well but believes in too narrow a prior is Bayesian in *method* and not *optimal*. Change the prior in the experiment, and see whether the belief follows.

# %%
rng = np.random.default_rng(6)
print("true spread of places   fitted belief")
for spread in (2.0, 4.0, 8.0):
    learner = simulate("Bayes", np.array([np.log(0.8), np.log(spread)]), 500, rng, spread)  # its belief follows the world
    stubborn = simulate("Bayes", truth, 500, rng, spread)  # it always believes in 4
    # GAP: fit "Bayes" to both, and store the two fitted values of sigma_p in a and b
    a, b = (np.exp(fit("Bayes", *data).x[1]) for data in (learner, stubborn))
    # END
    print(f"      {spread}                 learner {a:.1f}, stubborn {b:.1f}")

# %% [markdown]
# A constant pull towards the middle fits both subjects in a single experiment. Only when the world changes does learning a prior look different from a habit.
#
# ## What this doesn't show
#
# - A prior and a cost can stand in for each other: many pairs lead to the same responses. State which one you assumed.
# - Behaviour that fits Bayes says nothing yet about *how* cells would do it.
#
# ## Your turn: write it up
#
# 1. Design an experiment that separates "Bayes" from "switching" with as few trials as you can. Prove it with a confusion matrix.
# 2. Treat $\sigma$ as unknown, and fit it too. Which parameters still recover?
# 3. Apply the method to real responses: Laquitaine and Gardner (2018), *Neuron* 97, 462-474, whose data are in Neuromatch's [project notebooks](https://github.com/NeuromatchAcademy/course-content/tree/main/projects/behavior_and_theory). They argue for switching. Do you agree?
