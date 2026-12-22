# %% [markdown]
# # Case 5, research level: from ion channels to a balanced network
#
# **Simulated data**, made by your own models.
#
# **Before you start:** Case 5 of the course (the leaky integrate-and-fire neuron), and derivatives.
#
# **By the end, you can**
# 1. build the Hodgkin-Huxley neuron from its equations, and check it against known facts
# 2. derive the firing rate of a leaky integrate-and-fire neuron, and test your simulation against the formula
# 3. simulate a network of 1,000 spiking neurons in balance, and explain why it fires irregularly
# 4. tell a property of the model from an error of the numerical method

# %%
import matplotlib.pyplot as plt
import numpy as np

np.set_printoptions(legacy="1.25")  # prints 0.5 and not np.float64(0.5)

# %% [markdown]
# ## 1. The mathematics: Hodgkin and Huxley (1952)
#
# The membrane is a capacitor with ion channels beside it. Current that enters either charges the capacitor or leaves through a channel:
#
# $$C\frac{dV}{dt} = I - \bar g_{Na} m^3 h\,(V-E_{Na}) - \bar g_K n^4 (V-E_K) - g_L (V-E_L).$$
#
# Each of $m$, $h$ and $n$ is the chance that a gate is open. Closed gates open at rate $\alpha$, and open ones close at rate $\beta$:
#
# $$\frac{dx}{dt} = \alpha_x(V)(1-x) - \beta_x(V)\,x = \frac{x_\infty(V) - x}{\tau_x(V)}, \qquad x_\infty = \frac{\alpha_x}{\alpha_x+\beta_x}, \quad \tau_x = \frac{1}{\alpha_x+\beta_x}.$$
#
# **Derive the last step yourself**: collect the terms in $x$. You met the same balance in Case 4, with a single flickering channel.
#
# The units matter: mV, ms, µA/cm², mS/cm² and µF/cm². The rates below use the modern convention, with rest near −65 mV.
#
# **Question for you.** Sodium has both $m$ and $h$. What would happen without $h$?
#
# <details><summary>Answer</summary>h closes the sodium channel a short while after a depolarisation. Without it, the sodium current would go on, and the voltage would stay high instead of ending the spike. The recovery of h also makes most of the refractory period.</details>

# %%
def ratio(x, y):
    """x / (1 - exp(-x / y)), with its limit y at x = 0."""
    return np.where(np.abs(x) < 1e-7, y, x / (1 - np.exp(-np.where(np.abs(x) < 1e-7, 1, x) / y)))


def rates(V):
    """alpha and beta for the gates m, h and n, in 1/ms."""
    return {
        "m": (0.1 * ratio(V + 40, 10), 4 * np.exp(-(V + 65) / 18)),
        "h": (0.07 * np.exp(-(V + 65) / 20), 1 / (1 + np.exp(-(V + 35) / 10))),
        "n": (0.01 * ratio(V + 55, 10), 0.125 * np.exp(-(V + 65) / 80)),
    }


def steady(V):
    """The resting value of each gate at voltage V."""
    # GAP: return a dictionary with x_infinity for m, h and n
    return {gate: a / (a + b) for gate, (a, b) in rates(V).items()}
    # END


rest = steady(-65.0)
assert np.allclose([rest["m"], rest["h"], rest["n"]], [0.0529, 0.5961, 0.3177], atol=1e-3), "Known values at -65 mV are m = 0.053, h = 0.596, n = 0.318."

# %% [markdown]
# ## 2. Build it

# %%
C, G_NA, G_K, G_L = 1.0, 120.0, 36.0, 0.3
E_NA, E_K, E_L = 50.0, -77.0, -54.387


def hodgkin_huxley(I, T=200.0, dt=0.01):
    """I is a constant current. Returns the times, the voltage, and the gates (steps x 3)."""
    steps = int(T / dt)
    V, gates = np.empty(steps), np.empty((steps, 3))
    v = -65.0
    m, h, n = steady(v).values()
    for k in range(steps):
        V[k], gates[k] = v, (m, h, n)
        # GAP: compute dv/dt from the four currents, then update v
        current = I - G_NA * m**3 * h * (v - E_NA) - G_K * n**4 * (v - E_K) - G_L * (v - E_L)
        new_v = v + dt * current / C
        # END
        r = rates(v)
        m, h, n = (x + dt * (a * (1 - x) - b * x) for x, (a, b) in zip((m, h, n), (r["m"], r["h"], r["n"])))
        v = float(new_v)
    return dt * np.arange(steps), V, gates


def spike_times(time, V, level=0.0):
    """Times at which the voltage rises through the level."""
    return time[1:][(V[1:] >= level) & (V[:-1] < level)]


time, V, gates = hodgkin_huxley(10.0, T=50)
fig, axes = plt.subplots(2, 1, figsize=(7, 4), sharex=True)
axes[0].plot(time, V), axes[0].set_ylabel("mV"), axes[0].set_title("Simulated data: 10 µA/cm²")
axes[1].plot(time, gates, label=["m", "h", "n"]), axes[1].legend(), axes[1].set_xlabel("ms")
plt.show()
assert 30 < V.max() < 50 and V.min() > -80, "A spike should peak near +40 mV, and stay above E_K."

# %% [markdown]
# ### Is it the model, or the time step?
#
# Halve the step and compare. If the answer changes, you are looking at the method and not at the neuron.

# %%
for dt in (0.04, 0.02, 0.01, 0.005):
    x, v, _ = hodgkin_huxley(10.0, T=100, dt=dt)
    s = spike_times(x, v)
    print(f"dt = {dt}: {len(s)} spikes, last one at {s[-1]:.2f} ms")

# %% [markdown]
# ### How the rate depends on the current

# %%
currents = np.arange(0, 21, 2.0)
hh_rate = []
for I in currents:
    x, v, _ = hodgkin_huxley(I, T=300, dt=0.02)
    s = spike_times(x, v)
    # GAP: append the firing rate in spikes per second, from the spikes after the first 100 ms
    hh_rate.append(np.sum(s > 100) / 0.2)
    # END
print(dict(zip(currents, np.round(hh_rate))))

# %% [markdown]
# The rate jumps from 0 to about 50 or more spikes per second. This neuron can't fire slowly and steadily. In the language of Case 6, the resting state loses its stability through a **Hopf bifurcation**, and the rhythm starts at a frequency above zero. A leaky integrate-and-fire neuron starts from 0, as you will see.
#
# ## 3. The leaky neuron, against its formula
#
# $\tau \dot V = -(V - E_L) + RI$, with a spike at $V_\theta$, a reset to $V_r$, and a refractory time $t_{ref}$. **Solve it**: $V(t) = V_\infty + (V_r - V_\infty)e^{-t/\tau}$ with $V_\infty = E_L + RI$. Set $V(t) = V_\theta$, and solve for the time to the next spike:
#
# $$r = \left[t_{ref} + \tau \ln\frac{V_\infty - V_r}{V_\infty - V_\theta}\right]^{-1} \quad\text{for } V_\infty > V_\theta.$$

# %%
TAU, REST, THRESHOLD, RESET, REFRACTORY = 20.0, -70.0, -50.0, -60.0, 2.0  # ms and mV


def lif_formula(drive):
    """Rate in spikes per second. drive is R times I, in mV."""
    limit = REST + drive
    # GAP: return 0 if the limit doesn't reach the threshold, and the formula in spikes per second otherwise
    if limit <= THRESHOLD:
        return 0.0
    return 1000 / (REFRACTORY + TAU * np.log((limit - RESET) / (limit - THRESHOLD)))
    # END


def lif_simulated(drive, T=5000.0, dt=0.05):
    v, wait, count = RESET, 0.0, 0
    for _ in range(int(T / dt)):
        if wait > 0:
            wait -= dt
            continue
        v += dt * (REST - v + drive) / TAU
        if v >= THRESHOLD:
            v, wait, count = RESET, REFRACTORY, count + 1
    return 1000 * count / T


for drive in (19, 21, 25, 40):
    print(f"drive {drive} mV: formula {lif_formula(drive):6.2f}, simulation {lif_simulated(drive):6.2f} spikes/s")
    assert abs(lif_formula(drive) - lif_simulated(drive)) < 0.8, "Formula and simulation should agree."

# %% [markdown]
# ## 4. A network in balance
#
# A cell in the cortex gets thousands of inputs, and still fires irregularly. Averaging over thousands of inputs should smooth the noise away. Van Vreeswijk and Sompolinsky (1996) showed a way out. Let each cell receive $K$ inputs of strength $J/\sqrt K$. Excitation alone is then of order $\sqrt K$, far above threshold. Strong inhibition cancels it **on average**. What remains are fluctuations of order 1, and they drive the spikes.
#
# **Derive the scaling.** $K$ independent Poisson inputs at rate $r$ with strength $J/\sqrt K$ have a mean of $\sqrt K J r$ and a variance of $J^2 r$. The mean grows with $K$, and the variance doesn't.
#
# The network below has 800 excitatory and 200 inhibitory leaky neurons.

# %%
def network(g=5.0, outside=1.0, N=1000, p=0.1, J=1.0, T=1000.0, dt=0.1, seed=0, random_input=True):
    """Returns the spikes as (time in ms, cell), for a random network. g is how much stronger inhibition is than excitation.

    `outside` is the rate of external input, as a multiple of what brings a cell to threshold on average.
    """
    rng = np.random.default_rng(seed)
    excitatory = np.arange(N) < 0.8 * N
    # GAP: make the weight matrix W (receiver x sender). Each link exists with chance p. It is J from excitatory senders and -g * J from inhibitory ones
    W = (rng.random((N, N)) < p) * np.where(excitatory, J, -g * J)
    # END
    np.fill_diagonal(W, 0)
    outside_rate = outside * (THRESHOLD - REST) / (J * TAU)  # spikes per ms for each cell
    delay = int(1.5 / dt)
    waiting = np.zeros((delay, N))  # input that is still on its way
    v = rng.uniform(REST, THRESHOLD, N)
    blocked = np.zeros(N)
    out = []
    for k in range(int(T / dt)):
        v += dt * (REST - v) / TAU + waiting[k % delay] + J * (rng.poisson(outside_rate * dt, N) if random_input else outside_rate * dt)
        blocked -= dt
        v[blocked > 0] = RESET
        fired = np.flatnonzero(v >= THRESHOLD)
        v[fired], blocked[fired] = RESET, REFRACTORY
        waiting[k % delay] = W[:, fired].sum(1)
        out.append(np.column_stack([np.full(len(fired), k * dt), fired]))
    return np.concatenate(out)


def describe(spikes, N=1000, T=1000.0, skip=200.0):
    """Mean rate, the irregularity of single cells (CV of the waits), and how strongly the whole network moves together."""
    s = spikes[spikes[:, 0] > skip]
    rate = len(s) / N / (T - skip) * 1000
    cvs = []
    for cell in range(N):
        waits = np.diff(s[s[:, 1] == cell, 0])
        if len(waits) > 4:
            # GAP: append the CV: the standard deviation of the waits, divided by their mean
            cvs.append(waits.std() / waits.mean())
            # END
    count = np.histogram(s[:, 0], np.arange(skip, T, 5))[0]
    return rate, np.mean(cvs) if cvs else np.nan, count.var() / count.mean()


balanced = network()
unbalanced = network(g=2.0, outside=1.0)
fig, axes = plt.subplots(1, 2, figsize=(11, 3.5))
for ax, s, title in zip(axes, (balanced, unbalanced), ("strong inhibition, g = 5", "weak inhibition, g = 2")):
    rate, cv, together = describe(s)
    show = (s[:, 0] > 500) & (s[:, 0] < 700) & (s[:, 1] % 5 == 0)
    ax.plot(s[show, 0], s[show, 1], "k.", ms=2), ax.set_xlabel("ms"), ax.set_ylabel("cell"), ax.set_title(title)
    print(f"{title}: {rate:.0f} spikes/s, CV {cv:.2f}, count variance/mean {together:.1f}")
plt.show()

# %%
rate, cv, _ = describe(balanced)
assert cv > 0.6 and describe(unbalanced)[0] > 3 * rate, "With strong inhibition, cells should fire slowly and irregularly."

# %% [markdown]
# A Poisson process has a CV of 1, and a clock has a CV of 0. In the count of the whole network, a ratio of 1 would mean that the cells fire independently. Much larger values mean that they move together.
#
# ## 5. Defend it
#
# **Attack: is the irregularity made by the network, or is it only the noise from outside?** The external input is random here. Replace it with its mean, and see what remains.

# %%
quiet = network(outside=1.5, random_input=False)
noisy = network(outside=1.5)
for name, s in {"random input": noisy, "steady input": quiet}.items():
    rate, cv, _ = describe(s)
    print(f"{name}: {rate:.0f} spikes/s, CV {cv:.2f}")

# %% [markdown]
# If the cells still fire irregularly with a perfectly steady input, then the network makes its own irregularity. That is the central claim of the theory.
#
# ## What this doesn't show
#
# - A balanced model that fires irregularly doesn't prove that the cortex works this way. Other mechanisms can give irregular spikes too.
# - 1,000 cells with 100 inputs each is small. The theory is about large $K$. Test how the result changes with `N`.
# - Euler's method with a step of 0.1 ms ties spikes to a grid. That can create false synchrony.
#
# ## Your turn: write it up
#
# 1. Plot the rate and the CV for `g` from 1 to 8. Where does the behaviour change? Compare with Brunel (2000), *Journal of Computational Neuroscience* 8, 183-208.
# 2. Rebuild the network in [Brian2](https://brian2.readthedocs.io), the standard tool. Do the rate and CV agree with yours?
# 3. Write a figure legend of at most 80 words for the raster plot, with every parameter that a reader needs to repeat it.
