# %% [markdown]
# # Case 7, research level: rhythms in a real brain, and rhythms that aren't there
#
# **Real data.** Five minutes of electrical activity from the visual cortex and the hippocampus of a mouse that runs and rests. You will measure its rhythms, link them to spikes, and learn how a filter invents them.
#
# **Before you start:** Case 7 of the course, complex numbers ($e^{i\theta}$), and support unit 1.
#
# **By the end, you can**
# 1. derive why averaging spectra beats a longer recording, and write Welch's method
# 2. tell a real rhythm from the sloping background that every brain signal has
# 3. measure how spikes lock to the phase of a rhythm, without the bias of small samples
# 4. choose a control that keeps the slow structure of the data
#
# **Data:** Allen Institute, Visual Coding (Neuropixels), session 719161530, from [DANDI 000021](https://dandiarchive.org/dandiset/000021), CC BY 4.0. Reference: Siegle et al. (2021), *Nature* 592, 86-92. Changes are listed beside the data.

# %%
from pathlib import Path
from urllib.request import urlretrieve

import matplotlib.pyplot as plt
import numpy as np
from scipy import signal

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


d = np.load(fetch("allen_lfp.npz"))
fs = float(d["CA1_fs"])
lfp = {a: d[a].astype(float) for a in ("CA1", "VISp")}  # microvolts
speed = np.interp(np.arange(len(lfp["CA1"])) / fs, d["running_time"], d["running"])  # cm/s
print({a: f"{len(x) / fs:.0f} s, spread {x.std():.0f} µV" for a, x in lfp.items()}, f"sampled at {fs:.0f} Hz. Running in {np.mean(speed > 5):.0%} of the time")

# %% [markdown]
# ## 1. The mathematics
#
# The discrete Fourier transform of $N$ samples is $X_k=\sum_n x_n e^{-2\pi ikn/N}$, at the frequencies $k f_s/N$. The *periodogram* $|X_k|^2/(f_sN)$ estimates the power at each frequency.
#
# **The surprise:** for noise, a longer recording doesn't improve it. $X_k$ is a sum of many random terms, so its real and imaginary parts are Gaussian, and $|X_k|^2$ follows an exponential distribution. Its standard deviation **equals its mean**, however large $N$ is. More data only give more frequencies, each as noisy as before.
#
# Welch's way out: cut the recording into $M$ pieces, and average their spectra. The error falls as $1/\sqrt M$, and the price is resolution, $\Delta f = f_s/N_{piece}$. This is the trade-off of Case 7, now with a number for each side.
#
# **Question for you.** Why multiply each piece by a window that fades out at its ends?
#
# <details><summary>Answer</summary>The transform treats the piece as if it repeated for ever, so a jump between its end and its start looks like power at all frequencies. Strong slow activity then leaks into the fast bands. Fading out removes the jump.</details>

# %%
def welch(x, fs, piece):
    """Power spectral density from pieces of `piece` samples that overlap by half."""
    w = np.hanning(piece + 1)[:-1]
    out = []
    for start in range(0, len(x) - piece + 1, piece // 2):
        part = x[start : start + piece]
        # GAP: take the mean away, multiply by the window, transform with np.fft.rfft, and append the power divided by (fs * sum of w squared)
        out.append(np.abs(np.fft.rfft((part - part.mean()) * w)) ** 2 / (fs * np.sum(w**2)))
        # END
    power = np.mean(out, axis=0)
    power[1:-1] *= 2  # the negative frequencies
    return np.fft.rfftfreq(piece, 1 / fs), power


rng = np.random.default_rng(0)
x = rng.normal(size=100_000)
f, p = welch(x, 1000, 1000)
g, q = signal.welch(x, 1000, "hann", 1000)
assert np.allclose(p[1:], q[1:], rtol=1e-6), "Your spectrum differs from SciPy's."
print(f"white noise: spread of the estimate divided by its mean {p[1:-1].std() / p[1:-1].mean():.2f} with {len(x) // 500 - 1} pieces, {np.std(np.abs(np.fft.rfft(x)[1:-1]) ** 2) / np.mean(np.abs(np.fft.rfft(x)[1:-1]) ** 2):.2f} without cutting")

# %% [markdown]
# ## 2. Real rhythms: running and resting

# %%
piece = int(2 * fs)


def spectrum_when(x, mask):
    """Average spectrum of the 2 s pieces in which mask is true at least 90% of the time."""
    # GAP: collect the pieces of x (without overlap) in which mask.mean() > 0.9, and average welch over them. Return the frequencies, the mean power and the number of pieces
    pieces = [x[s : s + piece] for s in range(0, len(x) - piece + 1, piece) if mask[s : s + piece].mean() > 0.9]
    spectra = [welch(part, fs, piece)[1] for part in pieces]
    return np.fft.rfftfreq(piece, 1 / fs), np.mean(spectra, axis=0), len(pieces)
    # END


fig, axes = plt.subplots(1, 2, figsize=(10, 3.4), sharex=True)
theta = {}
for ax, (a, x) in zip(axes, lfp.items()):
    for name, mask in (("running", speed > 5), ("resting", speed < 1)):
        f, p, n = spectrum_when(x, mask)
        ok = (f >= 1) & (f <= 100)
        ax.loglog(f[ok], p[ok], label=f"{name}, {n} pieces")
        band, around = (f >= 6) & (f <= 9), ((f >= 3) & (f < 5)) | ((f > 11) & (f <= 14))
        slope = np.polyfit(np.log(f[around]), np.log(p[around]), 1)  # the background, a straight line in logarithms
        # GAP: store in theta[a, name] how many times the mean power in the band exceeds the background predicted by slope (np.exp of np.polyval)
        theta[a, name] = np.mean(p[band] / np.exp(np.polyval(slope, np.log(f[band]))))
        # END
    ax.set_title(f"Real data: {a}"), ax.set_xlabel("Hz"), ax.legend()
axes[0].set_ylabel("µV²/Hz"), plt.show()
print("power at 6 to 9 Hz, relative to the background:", {f"{a}, {n}": round(v, 2) for (a, n), v in theta.items()})

# %% [markdown]
# Every spectrum here slopes down, roughly as $1/f^\beta$. So "there is power at 7 Hz" says nothing: there is power everywhere. A rhythm is a **bump above the slope**. The hippocampus of a running rodent is known for one near 8 Hz, called theta. Is it there in your numbers, and does it need running?
#
# ## 3. Do spikes follow the rhythm?
#
# Filter around theta, and use the Hilbert transform to get a phase $\phi$ at every moment. For the phases of $n$ spikes, the usual measure is the length of their mean arrow, $R=\left|\frac1n\sum e^{i\phi_j}\right|$.
#
# **Derive its bias.** For random phases, $E[R^2]=\frac1{n^2}\sum_{j,k}E[e^{i(\phi_j-\phi_k)}]=\frac1n$, because only the terms with $j=k$ remain. So cells with few spikes seem locked. Leave these terms out, and you get the **pairwise phase consistency**, which is 0 on average for random phases, whatever $n$ is:
#
# $$PPC=\frac{n^2R^2-n}{n(n-1)}.$$

# %%
def ppc(phases):
    n = len(phases)
    # GAP: return the pairwise phase consistency from the formula
    return (np.abs(np.exp(1j * phases).sum()) ** 2 - n) / (n * (n - 1))
    # END


rng = np.random.default_rng(1)
for n in (10, 100):
    r = [rng.uniform(-np.pi, np.pi, n) for _ in range(4000)]
    print(f"random phases, {n} spikes: mean R {np.mean([np.abs(np.exp(1j * x).mean()) for x in r]):.3f}, mean PPC {np.mean([ppc(x) for x in r]):+.4f}")
    assert abs(np.mean([ppc(x) for x in r])) < 0.01


def phase_of(x, low, high):
    # The filter runs forwards and backwards, so it doesn't shift the phase
    sos = signal.butter(3, [low, high], "bandpass", fs=fs, output="sos")
    return np.angle(signal.hilbert(signal.sosfiltfilt(sos, x)))


phase = phase_of(lfp["CA1"], 6, 9)
at, cell = (d["CA1_spikes"] * fs).astype(int), d["CA1_cells"]
trains = [at[(cell == c) & (at < len(phase))] for c in range(cell.max() + 1)]
trains = [s[speed[s] > 5] for s in trains]
trains = [s for s in trains if len(s) >= 100]
locking = np.array([ppc(phase[s]) for s in trains])
print(f"{len(trains)} cells with at least 100 spikes during running. Median PPC {np.median(locking):.4f}, strongest {locking.max():.3f}")

# %% [markdown]
# ### Which cells are locked by more than luck?
#
# Shift all spikes of a cell in time by a random amount, within the running periods glued together. The shift keeps each cell's bursts and the rhythm of the field, and breaks only their relation. Shuffling single spikes would break the bursts too, and make the test too easy to pass.

# %%
run_index = np.flatnonzero(speed > 5)
running_phase = phase[run_index]
rng = np.random.default_rng(2)
p_values = []
for s, observed in zip(trains, locking):
    place = np.searchsorted(run_index, s)  # where each spike lies in the glued running time
    # GAP: make 200 values of ppc after shifting place by a random number of samples (use % len(running_phase)), and append (1 + number at or above observed) / 201 to p_values
    null = np.array([ppc(running_phase[(place + k) % len(running_phase)]) for k in rng.integers(int(fs), len(running_phase) - int(fs), 200)])
    p_values.append((1 + np.sum(null >= observed)) / 201)
    # END
p_values = np.array(p_values)
print(f"{np.sum(p_values < 0.01)} of {len(p_values)} cells pass p < 0.01. By luck alone, we expect about {0.01 * len(p_values):.1f}")
best = trains[int(np.argmax(locking))]
plt.figure(figsize=(5, 3)), plt.hist(np.degrees(phase[best]), 36), plt.xlabel("theta phase (degrees, 0 is the peak)"), plt.ylabel("spikes"), plt.title("Real data: the most strongly locked cell"), plt.show()

# %% [markdown]
# ## 4. Defend it: rhythms made by the filter
#
# Filter pure noise around 8 Hz. The result looks like a rhythm at 8 Hz, since nothing else was let through. It even waxes and wanes like a real one.

# %%
noise = np.cumsum(np.random.default_rng(3).normal(size=len(phase)))  # a random walk: power falls as 1/f², with no rhythm
sos = signal.butter(3, [6, 9], "bandpass", fs=fs, output="sos")
seconds = slice(int(20 * fs), int(23 * fs))
fig, axes = plt.subplots(2, 1, figsize=(8, 3.6), sharex=True)
axes[0].plot(np.arange(seconds.stop - seconds.start) / fs, signal.sosfiltfilt(sos, noise)[seconds]), axes[0].set_title("Simulated data: noise, filtered at 6 to 9 Hz")
axes[1].plot(np.arange(seconds.stop - seconds.start) / fs, signal.sosfiltfilt(sos, lfp["CA1"])[seconds], "tab:red"), axes[1].set_title("Real data: hippocampus, same filter"), axes[1].set_xlabel("s")
plt.tight_layout(), plt.show()


def bump(x):
    f, p = welch(x, fs, piece)
    band, around = (f >= 6) & (f <= 9), ((f >= 3) & (f < 5)) | ((f > 11) & (f <= 14))
    return np.mean(p[band] / np.exp(np.polyval(np.polyfit(np.log(f[around]), np.log(p[around]), 1), np.log(f[band]))))


# GAP: store the bump of 100 different random walks (60 s each) in null, to see how large it gets without any rhythm
null = np.array([bump(np.cumsum(np.random.default_rng(s).normal(size=int(60 * fs)))) for s in range(100)])
# END
print(f"bump in random walks: mean {null.mean():.2f}, 95% below {np.percentile(null, 95):.2f}.  Hippocampus: {bump(lfp['CA1']):.2f}")

# %% [markdown]
# So a filtered trace is never evidence for a rhythm. The spectrum *before* filtering is.
#
# ## What this doesn't show
#
# - **Volume conduction.** Electric fields spread through tissue. A signal recorded in the cortex may come from the hippocampus below it. Look again at 6 to 9 Hz in `VISp` with that in mind.
# - **Locking isn't driving.** Spikes and field may follow a common source.
# - **One animal, five minutes.** The spikes of all these cells share one rhythm and one brain, so the number of cells is not the sample size.
#
# ## Your turn: write it up
#
# 1. Report theta in the hippocampus in three sentences: the method with its settings, the bump, and its dependence on running.
# 2. Change the band to 5 to 10 Hz, and the filter order to 2 and 6. Which conclusions hold?
# 3. Compute a spectrogram with [MNE-Python](https://mne.tools)'s Morlet wavelets around the moments when the mouse starts to run. Which appears first, the running or the theta?
