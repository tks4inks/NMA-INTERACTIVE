# %% [markdown]
# # Case 10, research level: train networks, and open them
#
# **Real and simulated data.** You derive backpropagation, check it against PyTorch, decode a real visual cortex, and then train a network with memory and take it apart.
#
# **Before you start:** Case 10 of the course, the chain rule, and Case 8 at research level.
#
# **By the end, you can**
# 1. derive backpropagation for a network with one hidden layer, and verify it
# 2. train in PyTorch, and stop at the right time without touching the test data
# 3. compare a network with a linear decoder fairly
# 4. train a recurrent network on a decision task, and find the mechanism that it learned
#
# **Data:** Allen Institute, Visual Coding (Neuropixels), session 719161530, from [DANDI 000021](https://dandiarchive.org/dandiset/000021), CC BY 4.0. Reference: Siegle et al. (2021), *Nature* 592, 86-92.

# %%
from pathlib import Path
from urllib.request import urlretrieve

import matplotlib.pyplot as plt
import numpy as np
import torch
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


# %% [markdown]
# ## 1. The mathematics: blame, passed backwards
#
# One hidden layer, for a batch $X$ (trials × inputs) and targets $Y$ (trials × outputs):
#
# $$Z = XW_1+b_1,\quad H=\tanh(Z),\quad \hat Y=HW_2+b_2,\quad L=\tfrac1n\lVert\hat Y-Y\rVert^2.$$
#
# Start at the end, and apply the chain rule one step at a time. Call $\delta$ the derivative of the loss with respect to a layer's total input:
#
# $$\delta_2=\tfrac2n(\hat Y-Y),\qquad \delta_1=(\delta_2W_2^\top)\odot(1-H^2),\qquad \frac{\partial L}{\partial W_2}=H^\top\delta_2,\quad\frac{\partial L}{\partial W_1}=X^\top\delta_1.$$
#
# The derivatives with respect to the biases are the column sums of $\delta$. **Check the shapes**: each gradient must have the shape of its weights. This catches most errors.
#
# **Question for you.** What happens to $\delta_1$ if the units are saturated, with $H$ close to 1 or −1?
#
# <details><summary>Answer</summary>The factor 1 - H² goes to 0, so no blame gets through, and the first layer stops learning. That is the vanishing gradient. In a recurrent network, the factor is applied at each time step, so it matters much more there.</details>

# %%
def backward(X, Y, W1, b1, W2, b2):
    """Returns the loss and the gradients of W1, b1, W2 and b2."""
    # GAP: the forward pass, then the two deltas, then the four gradients
    H = np.tanh(X @ W1 + b1)
    miss = H @ W2 + b2 - Y
    d2 = 2 * miss / len(X)
    d1 = (d2 @ W2.T) * (1 - H**2)
    loss = np.sum(miss**2) / len(X)
    gradients = X.T @ d1, d1.sum(0), H.T @ d2, d2.sum(0)
    # END
    return loss, gradients


rng = np.random.default_rng(0)
X, Y = rng.normal(size=(20, 5)), rng.normal(size=(20, 2))
weights = [rng.normal(size=s) for s in ((5, 7), 7, (7, 2), 2)]
loss, mine = backward(X, Y, *weights)
t = [torch.tensor(w, requires_grad=True) for w in weights]
their_loss = ((torch.tanh(torch.tensor(X) @ t[0] + t[1]) @ t[2] + t[3] - torch.tensor(Y)) ** 2).sum() / 20
their_loss.backward()
for name, a, b in zip(("W1", "b1", "W2", "b2"), mine, t):
    assert np.allclose(a, b.grad.numpy()), f"The gradient of {name} differs from PyTorch's."
print("Your gradients equal PyTorch's. From now on, PyTorch does this step.")

# %% [markdown]
# ## 2. Real data: which way do the stripes move?
#
# The mouse saw stripes that drift in 8 directions. Predict the direction from the spikes in 2 seconds. Direction is a circle, so the network gives two numbers that should match $(\cos\theta,\sin\theta)$, and the angle follows from both.

# %%
d = np.load(fetch("allen_gratings.npz"))
shown = np.isfinite(d["orientation"])  # the others are empty screens
visual = np.char.startswith(d["area"], "VIS")
x_all = np.sqrt(d["counts"][visual][:, shown].T.astype(np.float32))
angle = np.radians(d["orientation"][shown])
order = np.arange(len(angle))
print(f"{x_all.shape[0]} trials, {x_all.shape[1]} cells in visual cortex, directions {np.unique(d['orientation'][shown])}")


def circular_miss(guess, truth):
    """The short way round between two angles, in degrees."""
    # GAP: return the absolute difference between the angles in degrees, never more than 180. Hint: np.angle(np.exp(1j * difference))
    return np.degrees(np.abs(np.angle(np.exp(1j * (guess - truth)))))
    # END


assert np.isclose(circular_miss(np.radians(355), np.radians(5)), 10), "From 355 to 5 degrees, the short way is 10."


def train(make, X, theta, train_i, stop_i, epochs=400, patience=30, lr=2e-3, decay=1e-2, seed=0):
    """Trains until the loss on stop_i no longer falls. Returns a function from X to angles."""
    torch.manual_seed(seed)
    mean, spread = X[train_i].mean(0), X[train_i].std(0) + 1e-3
    scale = lambda x: torch.tensor((x - mean) / spread, dtype=torch.float32)
    target = torch.tensor(np.column_stack([np.cos(theta), np.sin(theta)]), dtype=torch.float32)
    net = make(X.shape[1])
    optimiser = torch.optim.AdamW(net.parameters(), lr=lr, weight_decay=decay)
    best, best_state, waited = np.inf, None, 0
    A, B = scale(X[train_i]), scale(X[stop_i])
    for _ in range(epochs):
        net.train()
        for part in torch.randperm(len(A)).split(64):
            # GAP: one step of learning: clear the gradients, compute the mean squared error on this part, go backwards, and step the optimiser
            optimiser.zero_grad()
            loss = ((net(A[part]) - target[train_i][part]) ** 2).mean()
            loss.backward()
            optimiser.step()
            # END
        net.eval()
        with torch.no_grad():
            now = ((net(B) - target[stop_i]) ** 2).mean().item()
        if now < best:
            best, best_state, waited = now, {k: v.clone() for k, v in net.state_dict().items()}, 0
        else:
            waited += 1
            if waited > patience:
                break
    net.load_state_dict(best_state)

    def guess(x):
        with torch.no_grad():
            out = net.eval()(scale(x)).numpy()
        return np.arctan2(out[:, 1], out[:, 0])

    return guess


MODELS = {
    "linear": lambda n: nn.Linear(n, 2),
    "one hidden layer": lambda n: nn.Sequential(nn.Linear(n, 64), nn.ReLU(), nn.Dropout(0.5), nn.Linear(64, 2)),
    "two hidden layers": lambda n: nn.Sequential(nn.Linear(n, 128), nn.ReLU(), nn.Dropout(0.5), nn.Linear(128, 64), nn.ReLU(), nn.Dropout(0.5), nn.Linear(64, 2)),
}


def cross_validate(make, X, theta, folds):
    """Mean error in degrees on each test fold. The next fold decides when to stop."""
    out, k = [], folds.max() + 1
    for f in range(k):
        test, stop = folds == f, folds == (f + 1) % k
        # GAP: train on the trials in neither fold, and append the mean circular_miss on the test trials
        guess = train(make, X, theta, np.flatnonzero(~test & ~stop), np.flatnonzero(stop))
        out.append(circular_miss(guess(X[test]), theta[test]).mean())
        # END
    return np.array(out)


random_folds = np.random.default_rng(0).permutation(len(angle)) % 5
results = {name: cross_validate(make, x_all, angle, random_folds) for name, make in MODELS.items()}
for name, r in results.items():
    print(f"{name:18} {r.mean():5.1f} degrees off (folds from {r.min():.1f} to {r.max():.1f}). Chance: 90")
assert results["linear"].mean() < 45

# %% [markdown]
# The networks win by far. Before you celebrate, ask **whether the rival was a fair one**. Many cells in the visual cortex answer stripes of one orientation, whichever way they move. Such a cell fires for 0 and for 180 degrees. No weighted sum of it can point to $\cos\theta$, which has opposite signs there. So the linear model failed at the *form of the answer*, and maybe not at reading the cells.
#
# ### Attack: a better linear rival
#
# Let a linear decoder choose among the eight directions, with one weighted sum for each.

# %%
import warnings

from sklearn.linear_model import LogisticRegression

warnings.filterwarnings("ignore", category=FutureWarning)


def classify(X, theta, folds, C=0.01):
    """Mean error in degrees of a linear classifier with 8 classes, on each test fold."""
    names, label = np.unique(theta.round(6), return_inverse=True)
    out = []
    for f in range(folds.max() + 1):
        test = folds == f
        mean, spread = X[~test].mean(0), X[~test].std(0) + 1e-3
        # GAP: fit LogisticRegression(C=C, max_iter=2000) on the scaled training trials and their labels. Append the mean circular_miss of the guessed directions on the test trials
        model = LogisticRegression(C=C, max_iter=2000).fit((X[~test] - mean) / spread, label[~test])
        out.append(circular_miss(names[model.predict((X[test] - mean) / spread)], theta[test]).mean())
        # END
    return np.array(out)


fair = classify(x_all, angle, random_folds)
print(f"linear classifier  {fair.mean():5.1f} degrees off (folds from {fair.min():.1f} to {fair.max():.1f})")
print("mean error of the best network:", round(min(r.mean() for r in results.values()), 1))

# %% [markdown]
# Compare again. A gain over a weak rival says more about the rival than about your network. **Always report the strongest simple model that you can think of.**
#
# ### Attack: neighbours in time
#
# Random folds put a test trial between two training trials. The state of the animal drifts slowly, so neighbours resemble each other. Test on whole blocks of time instead.

# %%
# GAP: make folds of 5 blocks of neighbouring trials, and score the linear classifier on them. Store the result in blocks
block_folds = order * 5 // len(order)
blocks = classify(x_all, angle, block_folds)
# END
print(f"linear classifier, random folds {fair.mean():.1f} degrees, whole blocks of time {blocks.mean():.1f} degrees")

# %% [markdown]
# Which score answers the question "how well would this decoder work an hour later"? Report that one.
#
# ## 3. A network with memory
#
# **Simulated task.** Noisy evidence arrives for 30 steps. After that, the network must say which side was stronger on average. The best strategy is the one of Case 4: **add up all the evidence**. You don't tell the network this. You only reward the answer.
#
# $$h_t = \tanh(Wh_{t-1}+Uu_t+b),\qquad \text{answer}=v^\top h_T.$$

# %%
STEPS = 30


def evidence(trials, rng, strengths=(-0.4, -0.2, -0.1, 0.1, 0.2, 0.4)):
    s = rng.choice(strengths, trials)
    u = s[:, None] + rng.normal(size=(trials, STEPS))
    return torch.tensor(u[:, :, None], dtype=torch.float32), torch.tensor(s > 0, dtype=torch.float32), s


class Decider(nn.Module):
    def __init__(self, units=48):
        super().__init__()
        self.rnn, self.out = nn.RNN(1, units, batch_first=True), nn.Linear(units, 1)

    def forward(self, u):
        states, _ = self.rnn(u)
        # GAP: return the answer from the last state (one number for each trial), and all the states
        return self.out(states[:, -1])[:, 0], states
        # END


torch.manual_seed(1)
net, rng = Decider(), np.random.default_rng(1)
optimiser = torch.optim.Adam(net.parameters(), lr=1e-3)
for step in range(1500):
    u, right, _ = evidence(128, rng)
    loss = nn.functional.binary_cross_entropy_with_logits(net(u)[0], right)
    optimiser.zero_grad(), loss.backward()
    nn.utils.clip_grad_norm_(net.parameters(), 1.0)  # keeps a rare huge gradient from ruining the network
    optimiser.step()

u, right, s = evidence(20_000, np.random.default_rng(2))
with torch.no_grad():
    logit, states = net(u)
network = np.mean((logit > 0).numpy() == right.numpy())
# GAP: store the share of correct answers of the ideal strategy (the sign of the summed evidence) in ideal
ideal = np.mean((u.sum((1, 2)) > 0).numpy() == right.numpy())
# END
print(f"network {network:.1%} correct, ideal {ideal:.1%}, only the last step {np.mean((u[:, -1, 0] > 0).numpy() == right.numpy()):.1%}")
assert network > ideal - 0.03

# %% [markdown]
# ### Open it, step 1: which moments does it use?
#
# For trials with the *same* strength, average the noise on trials that ended "right", and subtract the same for "left". This is a **psychophysical kernel**, a tool that works on animals too. A perfect adder gives a flat line. A leaky one forgets the start.

# %%
kernel = np.zeros(STEPS)
answers = (logit > 0).numpy()
for strength in np.unique(s):
    k = s == strength
    # GAP: add to kernel the mean evidence over time on trials answered "right" minus that on trials answered "left", for this strength, divided by 6
    kernel += (u[k & answers, :, 0].numpy().mean(0) - u[k & ~answers, :, 0].numpy().mean(0)) / 6
    # END
plt.figure(figsize=(6, 3)), plt.plot(kernel, "o-"), plt.ylim(0, None), plt.xlabel("step"), plt.ylabel("weight in the decision"), plt.title("Simulated data: what the network listens to"), plt.show()
print(f"first five steps {kernel[:5].mean():.2f}, last five {kernel[-5:].mean():.2f}")

# %% [markdown]
# ### Step 2: how does it hold the sum?
#
# To add up evidence, a network must stand still when nothing comes in, at *every* value of the sum. That needs a **line of fixed points**. Around each, one eigenvalue of the Jacobian lies close to 1 (it neither fades nor grows), and all the others lie below.

# %%
W, U = net.rnn.weight_hh_l0.detach().numpy(), net.rnn.weight_ih_l0.detach().numpy()
bias = (net.rnn.bias_hh_l0 + net.rnn.bias_ih_l0).detach().numpy()


def slowest_point(h, steps=3000, lr=0.05):
    """Moves h downhill on the speed |F(h) - h|² with no input. Returns the point and its speed."""
    h = torch.tensor(h, requires_grad=True)
    opt = torch.optim.Adam([h], lr=lr)
    w, b = torch.tensor(W), torch.tensor(bias)
    for k in range(steps):
        speed = ((torch.tanh(w @ h + b) - h) ** 2).sum()
        opt.zero_grad(), speed.backward(), opt.step()
        if k == steps // 2:
            opt.param_groups[0]["lr"] = lr / 20
    return h.detach().numpy(), speed.item()


ends = states[:, -1].numpy()
total = u.sum((1, 2)).numpy()
print("start: summed evidence   speed      sizes of the three largest eigenvalues   read-out")
line = []
for target in (-12, -6, 0, 6, 12):
    h, speed = slowest_point(ends[np.argmin(np.abs(total - target))])
    # GAP: the Jacobian of tanh(W h + b) at h. Each row of W is multiplied by 1 - tanh²
    J = (1 - np.tanh(W @ h + bias) ** 2)[:, None] * W
    # END
    sizes = np.sort(np.abs(np.linalg.eigvals(J)))[::-1][:3]
    line.append(h @ net.out.weight.detach().numpy()[0])
    print(f"{target:12}          {speed:.1e}    {np.round(sizes, 2)}                      {line[-1]:+.1f}")

# %% [markdown]
# Read the table. Is there one eigenvalue near 1 and a gap to the next? Do the points spread along the read-out, or fall into two groups? In the first case, the network stores a graded sum. In the second, it stores a *decision*. Sussillo and Barak (2013), *Neural Computation* 25, 626-649, introduced this method.
#
# ## 4. Defend it
#
# **Attack: one network is one animal.** Another start may give another solution. Train a few more, and compare the kernels, not only the scores.

# %%
def quick(seed, steps=600, units=32):
    torch.manual_seed(seed)
    model, rng = Decider(units), np.random.default_rng(seed)
    opt = torch.optim.Adam(model.parameters(), lr=2e-3)
    for _ in range(steps):
        u, right, _ = evidence(128, rng)
        loss = nn.functional.binary_cross_entropy_with_logits(model(u)[0], right)
        opt.zero_grad(), loss.backward(), nn.utils.clip_grad_norm_(model.parameters(), 1.0), opt.step()
    u, right, s = evidence(10_000, np.random.default_rng(99))
    with torch.no_grad():
        a = (model(u)[0] > 0).numpy()
    noise = u[:, :, 0].numpy() - s[:, None]
    k = noise[a].mean(0) - noise[~a].mean(0)
    return np.mean(a == right.numpy()), k[:5].mean() / k[-5:].mean()


for seed in range(10, 14):
    score, early = quick(seed)
    print(f"network {seed}: {score:.1%} correct, early evidence counts {early:.2f} times as much as late")

# %% [markdown]
# ## What this doesn't show
#
# - A trained network is a *hypothesis* about a brain. That both solve the task isn't evidence that they do it in the same way.
# - Decoding direction from the visual cortex shows that the information is there. It doesn't show that the mouse uses it.
#
# ## Your turn: write it up
#
# 1. Describe the mechanism of your network in at most 80 words, with the evidence for each statement.
# 2. Add a cost on activity (`states.pow(2).mean()`), and train again. Does the mechanism change?
# 3. Replace `nn.RNN` by `nn.GRU`. Are the scores, the kernels and the fixed points the same?
