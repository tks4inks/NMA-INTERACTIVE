# %% [markdown]
# # Case 14, research level: learning models that you can trust
#
# **Simulated data.** Reinforcement learning models are fitted to choices in thousands of papers. Many of the fitted parameters can't be trusted. You will learn how to find out.
#
# **Before you start:** Case 14 of the course, maximum likelihood (Case 2).
#
# **By the end, you can**
# 1. derive the likelihood of a learning model, trial by trial
# 2. fit several models to choices, and test whether you can recover parameters and models
# 3. show why a comparison of models can fail, with a confusion matrix
# 4. test a model by simulating it, and not only by its fit
#
# The steps follow Wilson and Collins (2019), [*Ten simple rules for the computational modeling of behavioral data*](https://elifesciences.org/articles/49547).

# %%
import matplotlib.pyplot as plt
import numpy as np
from scipy import stats
from scipy.optimize import minimize
from scipy.special import expit

np.set_printoptions(legacy="1.25")  # prints 0.5 and not np.float64(0.5)

# %% [markdown]
# ## 1. The mathematics
#
# Two options pay with chances that drift slowly. After choosing $c_t$ and seeing the reward $r_t$, the agent updates only the chosen value:
#
# $$Q_{t+1}(c_t) = Q_t(c_t) + \alpha\,[r_t - Q_t(c_t)].$$
#
# **Unroll the recursion** to see what $\alpha$ means. After $n$ choices of an option, $Q = \sum_k \alpha(1-\alpha)^{k} r_{n-k} + (1-\alpha)^nQ_0$. It is an average that forgets, with a memory of about $1/\alpha$ choices.
#
# The choice is random with a softmax: $P(c_t = 1) = \sigma\big(\beta[Q_t(1) - Q_t(0)] + \kappa\,(2c_{t-1}-1)\big)$. $\beta$ says how strictly values guide choices, and $\kappa$ is a pull to repeat the last choice, whatever it paid.
#
# Choices depend on each other, but the likelihood still factorises, because each one is conditioned on the past: $P(c_{1:T}) = \prod_t P(c_t \mid c_{1:t-1}, r_{1:t-1})$.
#
# **Question for you.** What happens to $\beta$ if $\alpha$ is close to 0?
#
# <details><summary>Answer</summary>The values hardly move away from their start, so their difference stays tiny. A large beta can make up for it. The data then determine the product of the two better than either alone, and the estimates trade off.</details>

# %%
def rewards(T, rng):
    """The chance to pay of both options on each trial. They wander between 0.1 and 0.9."""
    p = np.empty((T, 2))
    p[0] = rng.uniform(0.25, 0.75, 2)
    for t in range(1, T):
        p[t] = p[t - 1] + rng.normal(0, 0.05, 2)
        p[t] = np.where(p[t] > 0.9, 1.8 - p[t], np.where(p[t] < 0.1, 0.2 - p[t], p[t]))
    return p


def simulate(theta, T=300, seed=0):
    """theta is alpha for wins, alpha for losses, beta, kappa. Returns choices, rewards and the paying chances."""
    win, loss, beta, kappa = theta
    rng = np.random.default_rng(seed)
    p, Q, last = rewards(T, rng), np.array([0.5, 0.5]), 0
    c, r = np.empty(T, int), np.empty(T)
    for t in range(T):
        # GAP: draw the choice c[t] from the softmax, draw the reward r[t], and update the chosen value. Use win or loss as the learning rate, by the reward. last is -1, 0 or 1
        c[t] = rng.random() < expit(beta * (Q[1] - Q[0]) + kappa * last)
        r[t] = rng.random() < p[t, c[t]]
        Q[c[t]] += (win if r[t] else loss) * (r[t] - Q[c[t]])
        # END
        last = 2 * c[t] - 1
    return c, r, p


def nll(theta, c, r):
    """Negative log-likelihood of choices c and rewards r."""
    win, loss, beta, kappa = theta
    q0 = q1 = 0.5
    last, total = 0, 0.0
    for choice, reward in zip(c.tolist(), r.tolist()):
        z = beta * (q1 - q0) + kappa * last
        # GAP: add the cost of this choice, log(1 + exp(-z)) for choice 1 and log(1 + exp(z)) for choice 0. Then update the chosen value as in simulate
        total += np.logaddexp(0, -z if choice else z)
        rate = win if reward else loss
        if choice:
            q1 += rate * (reward - q1)
        else:
            q0 += rate * (reward - q0)
        # END
        last = 2 * choice - 1
    return total


c, r, p = simulate((0.4, 0.4, 5, 0), 4000)
assert np.isclose(nll((0.4, 0.4, 0, 0), c, r), 4000 * np.log(2)), "With beta = 0 and kappa = 0, each choice is a coin toss."
assert nll((0.4, 0.4, 5, 0), c, r) < min(nll((0.1, 0.1, 5, 0), c, r), nll((0.8, 0.8, 5, 0), c, r), nll((0.4, 0.4, 2, 0), c, r)), "The true parameters should beat others that are far away."
print(f"mean reward {r.mean():.2f}, and {p.max(1).mean():.2f} for an agent that always knows the better option")

# %% [markdown]
# ## 2. Build it: three rival models
#
# - **Q**: one learning rate and $\beta$
# - **Q + habit**: adds $\kappa$
# - **two rates**: separate rates for wins and losses, no habit

# %%
def to_theta(v, model):
    """From an unlimited search space to (win, loss, beta, kappa)."""
    a, beta = expit(v[0]), np.exp(v[1])
    return {"Q": lambda: (a, a, beta, 0.0), "Q + habit": lambda: (a, a, beta, v[2]), "two rates": lambda: (a, expit(v[2]), beta, 0.0)}[model]()


SIZE = {"Q": 2, "Q + habit": 3, "two rates": 3}


def fit(model, c, r, starts=2, seed=0):
    """Returns theta and the BIC."""
    rng, best = np.random.default_rng(seed), None
    prior = np.array([0.0, 1.3, 0.0])[: SIZE[model]]
    for k in range(starts):
        v0 = prior + (k > 0) * rng.normal(0, 0.8, len(prior))
        res = minimize(lambda v: nll(to_theta(v, model), c, r) + 0.02 * np.sum((v - prior) ** 2), v0, method="L-BFGS-B")
        best = res if best is None or res.fun < best.fun else best
    theta = to_theta(best.x, model)
    # GAP: store the BIC in bic: twice the negative log-likelihood, plus the number of parameters times the log of the number of trials
    bic = 2 * nll(theta, c, r) + SIZE[model] * np.log(len(c))
    # END
    return theta, bic


def draw(model, rng):
    """Random but reasonable true parameters."""
    a, b, beta = rng.uniform(0.1, 0.9), rng.uniform(0.1, 0.9), np.exp(rng.normal(1.3, 0.4))
    return {"Q": (a, a, beta, 0.0), "Q + habit": (a, a, beta, rng.normal(0, 0.8)), "two rates": (a, b, beta, 0.0)}[model]


# %% [markdown]
# ## 3. Recover the parameters
#
# Do this **before** you collect data. It tells you how many trials you need.

# %%
fig, axes = plt.subplots(1, 3, figsize=(11, 3.3))
for T, colour in ((100, "0.7"), (500, "tab:blue")):
    rng = np.random.default_rng(1)
    truth, found = [], []
    for k in range(40):
        theta = draw("Q + habit", rng)
        # GAP: simulate T trials from theta with seed=k, fit "Q + habit" with starts=1, and append theta to truth and the estimate to found
        c, r, _ = simulate(theta, T, seed=k)
        truth.append(theta), found.append(fit("Q + habit", c, r, starts=1)[0])
        # END
    truth, found = np.array(truth), np.array(found)
    for ax, k, name in zip(axes, (0, 2, 3), ("alpha", "beta", "kappa")):
        ax.plot(truth[:, k], found[:, k], "o", color=colour, ms=4, label=f"{T} trials"), ax.set_title(name), ax.set_xlabel("true")
        print(f"{T} trials, {name}: rank correlation {stats.spearmanr(truth[:, k], found[:, k])[0]:.2f}")
axes[1].set_ylim(0, 30), axes[0].legend(), axes[0].set_ylabel("found"), plt.tight_layout(), plt.show()

# %% [markdown]
# ## Recover the models
#
# Simulate from each model, fit all three, and count which one wins. Each row of the **confusion matrix** is a true model.

# %%
models = list(SIZE)
confusion = np.zeros((3, 3))
rng = np.random.default_rng(2)
for i, true in enumerate(models):
    for k in range(25):
        c, r, _ = simulate(draw(true, rng), 400, seed=1000 + 100 * i + k)
        # GAP: fit all models with starts=1, and add 1 to the entry of the model with the lowest BIC
        winner = int(np.argmin([fit(m, c, r, starts=1)[1] for m in models]))
        confusion[i, winner] += 1
        # END
confusion /= confusion.sum(1, keepdims=True)
print("rows: true model, columns: winner", models), print(confusion.round(2))
print("chance that the winner is the true model, if all three were equally likely before:", (np.diag(confusion) / confusion.sum(0)).round(2))

# %%
assert np.allclose(confusion.sum(1), 1) and np.diag(confusion).mean() > 0.5

# %% [markdown]
# The last line is what a reader of your paper needs: *given that a model won, how likely is it true?* It is a column of the matrix, and not a row.
#
# ## 4. Defend it: the wrong model, fitted well
#
# Here is an agent that doesn't learn values at all. It repeats a choice after a win, and switches after a loss, with 15% slips. Fit the Q models to it. One of them will win, because one always does.

# %%
def win_stay(T=400, slip=0.15, seed=0):
    rng = np.random.default_rng(seed)
    p, c, r = rewards(T, rng), np.zeros(T, int), np.empty(T)
    for t in range(T):
        if t:
            c[t] = c[t - 1] if r[t - 1] else 1 - c[t - 1]
            if rng.random() < slip:
                c[t] = 1 - c[t]
        r[t] = rng.random() < p[t, c[t]]
    return c, r


def signature(c, r):
    """Chance to repeat after: two wins, a loss then a win, a win then a loss, two losses. All on trials with the same choice twice."""
    stay, same = c[2:] == c[1:-1], c[1:-1] == c[:-2]
    # GAP: return the four chances as a list. The first letter is the reward two trials back, and the second the reward one trial back
    return [np.mean(stay[same & (r[:-2] == a) & (r[1:-1] == b)]) for a, b in ((1, 1), (0, 1), (1, 0), (0, 0))]
    # END


c, r = win_stay(4000)
fits = {m: fit(m, c, r) for m in models}
winner = min(fits, key=lambda m: fits[m][1])
print("winner by BIC:", winner, "with", np.round(fits[winner][0], 2))
cs, rs, _ = simulate(fits[winner][0], 4000, seed=9)
print("chance to repeat after  win-win, loss-win, win-loss, loss-loss")
print("  the real agent       ", np.round(signature(c, r), 2))
print("  the winning model    ", np.round(signature(cs, rs), 2))

# %% [markdown]
# A BIC compares models with each other. It never says that the best of them is good. Simulating the winner and comparing its *behaviour* with the data does. Look for a pattern that the model gets wrong, and choose the pattern before you look.
#
# ## What this doesn't show
#
# - A fitted $\alpha$ is a property of the subject **in this task**. It often doesn't carry over to another one.
# - A brain signal that correlates with the model's prediction error also correlates with the reward itself. Separate them before you claim an error signal.
#
# ## Your turn: write it up
#
# 1. State the smallest number of trials with which you would report $\alpha$ and $\beta$, with your evidence.
# 2. Add win-stay-lose-shift as a fourth model, and rebuild the confusion matrix.
# 3. Fit 20 simulated subjects with a **hierarchical** prior: estimate the group mean and spread, then refit each subject with them. How much closer to the truth are the estimates?
