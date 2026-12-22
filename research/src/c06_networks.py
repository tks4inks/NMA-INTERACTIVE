# %% [markdown]
# # Case 6, research level: when does a network start to oscillate?
#
# **Simulated data**, made by your own model.
#
# **Before you start:** Case 6 of the course, partial derivatives, and eigenvalues of a 2 × 2 matrix.
#
# **By the end, you can**
# 1. find all fixed points of a two-population network and derive its Jacobian
# 2. predict from eigenvalues whether it settles or oscillates, and at which frequency
# 3. trace a bifurcation and check the prediction against simulation
# 4. say which conclusions depend on the numbers you picked

# %%
import matplotlib.pyplot as plt
import numpy as np
from scipy.integrate import solve_ivp
from scipy.optimize import brentq, root

np.set_printoptions(legacy="1.25")  # prints 0.5 and not np.float64(0.5)

# %% [markdown]
# ## 1. The mathematics
#
# The Wilson-Cowan model, with excitatory activity $E$ and inhibitory activity $I$:
#
# $$\tau_E\dot E = -E + F_E(w_{EE}E - w_{EI}I + h), \qquad \tau_I\dot I = -I + F_I(w_{IE}E - w_{II}I).$$
#
# $F(x) = \dfrac{1}{1+e^{-a(x-\theta)}} - \dfrac{1}{1+e^{a\theta}}$, so that no input gives no activity.
#
# **Derive the Jacobian** at a fixed point. With $F'_E$ and $F'_I$ taken at the total inputs there:
#
# $$J = \begin{pmatrix} (-1+w_{EE}F'_E)/\tau_E & -w_{EI}F'_E/\tau_E \\ w_{IE}F'_I/\tau_I & (-1-w_{II}F'_I)/\tau_I \end{pmatrix}.$$
#
# A small disturbance $\delta$ follows $\dot\delta = J\delta$. For a 2 × 2 matrix, the fixed point is stable if and only if $\operatorname{tr}J<0$ and $\det J>0$. If $\det J>0$ and the trace crosses 0, a pair of complex eigenvalues crosses the imaginary axis. This is a **Hopf bifurcation**, and the rhythm starts near the frequency $\sqrt{\det J}/2\pi$.
#
# **Question for you.** Which term can make the trace positive? What does this say about where the rhythm comes from?
#
# <details><summary>Answer</summary>Only the self-excitation, w_EE F'_E. With too little of it, the trace is always negative, and this model can't oscillate for ever, however strong the inhibition is.</details>

# %%
P = dict(tE=10.0, tI=20.0, wEE=6.4, wEI=4.8, wIE=6.0, wII=1.2, aE=1.2, thE=2.8, aI=1.0, thI=4.0, h=0.8)  # times in ms


def F(x, a, th):
    return 1 / (1 + np.exp(-a * (x - th))) - 1 / (1 + np.exp(a * th))


def dF(x, a, th):
    # GAP: return the derivative of F with respect to x
    y = 1 / (1 + np.exp(-a * (x - th)))
    return a * y * (1 - y)
    # END


def flow(z, p):
    E, I = z
    return np.array([(-E + F(p["wEE"] * E - p["wEI"] * I + p["h"], p["aE"], p["thE"])) / p["tE"], (-I + F(p["wIE"] * E - p["wII"] * I, p["aI"], p["thI"])) / p["tI"]])


def jacobian(z, p):
    E, I = z
    sE = dF(p["wEE"] * E - p["wEI"] * I + p["h"], p["aE"], p["thE"])
    sI = dF(p["wIE"] * E - p["wII"] * I, p["aI"], p["thI"])
    # GAP: return the 2 x 2 Jacobian from the formula above
    return np.array([[(-1 + p["wEE"] * sE) / p["tE"], -p["wEI"] * sE / p["tE"]], [p["wIE"] * sI / p["tI"], (-1 - p["wII"] * sI) / p["tI"]]])
    # END


z = np.array([0.3, 0.2])
numeric = np.column_stack([(flow(z + e, P) - flow(z - e, P)) / 2e-6 for e in 1e-6 * np.eye(2)])
assert np.allclose(numeric, jacobian(z, P), atol=1e-6), "The Jacobian doesn't match finite differences. Check each sign, and which time constant belongs to which row."

# %% [markdown]
# ## 2. Build it: every fixed point, and its fate
#
# A root finder gives only the root near its start, so begin from a grid of starts and keep the different ones.

# %%
def fixed_points(p):
    """All fixed points as rows, in order of E."""
    found = []
    for E in np.linspace(0, 1, 11):
        for I in np.linspace(0, 1, 11):
            r = root(flow, [E, I], args=(p,), jac=jacobian, tol=1e-12)
            # GAP: keep r.x if the search succeeded, the flow is 0 there, and it isn't in found already
            if r.success and np.abs(flow(r.x, p)).max() < 1e-10 and not any(np.abs(r.x - f).max() < 1e-5 for f in found):
                found.append(r.x)
            # END
    return np.array(sorted(found, key=lambda f: f[0]))


def fate(z, p):
    J = jacobian(z, p)
    trace, det = np.trace(J), np.linalg.det(J)
    if det < 0:
        return "saddle"
    return ("stable" if trace < 0 else "unstable") + (" spiral" if trace**2 < 4 * det else " node")


for z in fixed_points(P):
    print(f"E = {z[0]:.3f}, I = {z[1]:.3f}: {fate(z, P)}, eigenvalues {np.round(np.linalg.eigvals(jacobian(z, P)), 4)} per ms")

# %%
def run(p, start=(0.25, 0.25), T=1500):
    return solve_ivp(lambda t, z: flow(z, p), (0, T), start, t_eval=np.arange(0, T, 0.5), rtol=1e-8, atol=1e-10)


grid = np.linspace(0, 1, 200)
EE, II = np.meshgrid(grid, grid)
dE, dI = flow((EE, II), P)
fig, axes = plt.subplots(1, 2, figsize=(11, 4))
axes[0].contour(grid, grid, dE, [0], colors="tab:red"), axes[0].contour(grid, grid, dI, [0], colors="tab:blue")
s = (slice(None, None, 14),) * 2
axes[0].quiver(EE[s], II[s], dE[s], dI[s], color="0.6")
path = run(P)
axes[0].plot(*path.y, "k", lw=1), axes[0].set_xlabel("E"), axes[0].set_ylabel("I"), axes[0].set_title("nullclines (E red, I blue) and one path")
axes[1].plot(path.t[:800], path.y[0][:800]), axes[1].set_xlabel("ms"), axes[1].set_ylabel("E"), axes[1].set_title("Simulated data")
plt.show()

# %% [markdown]
# ## 3. Use it: find the bifurcation
#
# Change how fast inhibition is, $\tau_I$. The fixed points don't move, since $\tau$ only sets the tempo. But the trace changes. **Solve for the critical value**: set $\operatorname{tr} J=0$:
#
# $$\tau_I^* = \tau_E\,\frac{1+w_{II}F'_I}{w_{EE}F'_E-1}.$$

# %%
fixed = [z for z in fixed_points(P) if np.linalg.det(jacobian(z, P)) > 0][-1]  # the active fixed point
sE = dF(P["wEE"] * fixed[0] - P["wEI"] * fixed[1] + P["h"], P["aE"], P["thE"])
sI = dF(P["wIE"] * fixed[0] - P["wII"] * fixed[1], P["aI"], P["thI"])
# GAP: store the critical time constant in critical, and the predicted frequency at that point, in Hz, in predicted
critical = P["tE"] * (1 + P["wII"] * sI) / (P["wEE"] * sE - 1)
predicted = 1000 * np.sqrt(np.linalg.det(jacobian(fixed, P | {"tI": critical}))) / (2 * np.pi)
# END
print(f"active fixed point E = {fixed[0]:.3f}, I = {fixed[1]:.3f}")
print(f"predicted: a rhythm of {predicted:.1f} Hz starts at tau_I = {critical:.2f} ms")
assert abs(np.trace(jacobian(fixed, P | {"tI": critical}))) < 1e-9


def rhythm(p, start):
    """Size and frequency (Hz) of the swing of E, after it had time to settle."""
    r = run(p, start, 6000)
    E = r.y[0][r.t > 4000]
    up = np.flatnonzero((E[1:] > E.mean()) & (E[:-1] <= E.mean()))
    return np.ptp(E), 1000 / (0.5 * np.mean(np.diff(up))) if len(up) > 2 and np.ptp(E) > 1e-3 else 0.0


print("tau_I   from near the fixed point: size, Hz     from far away: size, Hz")
for factor in (0.8, 0.9, 0.97, 1.03, 1.1, 1.3, 1.6):
    p = P | {"tI": critical * factor}
    near, far = rhythm(p, fixed + 0.01), rhythm(p, (0.25, 0.25))
    print(f"{p['tI']:5.1f}   {near[0]:.3f}, {near[1]:4.1f}                             {far[0]:.3f}, {far[1]:4.1f}")

# %% [markdown]
# Compare the two columns just below the critical value. If the network settles from a near start and swings from a far one, both states exist at the same time. Theory based on small disturbances can't see that: it describes only the neighbourhood of the fixed point. With the numbers used here, the two columns agree, and the swing grows from zero. This is called a *supercritical* bifurcation. Notice too that the frequency matches the prediction only close to the critical value.
#
# ## 4. Defend it
#
# **Attack: does the rhythm depend on lucky numbers?** Change all weights at random by up to 10%, and count how often the network at the original $\tau_I$ still oscillates.

# %%
rng = np.random.default_rng(0)
result = []
for _ in range(60):
    # GAP: make a copy of P in which wEE, wEI, wIE and wII are each multiplied by a random number between 0.9 and 1.1. Append True to result if the size of the swing is above 0.05
    p = P | {k: P[k] * rng.uniform(0.9, 1.1) for k in ("wEE", "wEI", "wIE", "wII")}
    result.append(rhythm(p, (0.25, 0.25))[0] > 0.05)
    # END
print(f"it oscillates in {np.mean(result):.0%} of the changed networks")

# %% [markdown]
# Report such a number whenever you claim that a model "explains" a rhythm. A result that needs weights right to a few per cent also needs an explanation of how a brain would keep them there.
#
# ## What this doesn't show
#
# - A frequency in the right range is weak evidence. Many circuits, and many models, give 10 to 40 Hz.
# - Rate models have no spikes. Synchrony between single spikes is outside their reach.
# - Near the bifurcation, noise alone can make a *stable* network look rhythmic.
#
# ## Your turn: write it up
#
# 1. Draw a map of the behaviour over `h` and `tI`: silent, active or rhythmic. Mark the line where the trace is 0.
# 2. Add noise to `h` at 0.9 times the critical value. Measure the power spectrum. Could an experimenter tell this from a true oscillation?
# 3. Write a methods paragraph that lets a reader rebuild the model with nothing else at hand.
