# %% [markdown]
# # Support unit 3: read a paper, and write one
#
# **Simulated data.** Reading and writing are skills with methods, just as fitting a model is. Here you check the numbers of a paper, judge its evidence, and build your own from the figures outwards.
#
# **By the end, you can**
# 1. read a paper in three passes, and state its claim, its evidence and the gap between them
# 2. check reported statistics for errors
# 3. calculate what a "significant" result from a small study is worth
# 4. write an abstract, a results paragraph and an answer to a reviewer

# %%
import matplotlib.pyplot as plt
import numpy as np
from scipy import stats

np.set_printoptions(legacy="1.25")  # prints 0.5 and not np.float64(0.5)

# %% [markdown]
# ## 1. Three passes
#
# 1. **Five minutes.** Title, abstract, figures. Write the main claim in one sentence, as "X does Y in Z, shown by W".
# 2. **One hour.** For each figure: what was measured, in how many animals, compared with what? What would the figure look like if the claim were false?
# 3. **As long as it takes.** The methods. Rebuild the main analysis on paper. What would you have to ask the authors?
#
# Practise on the paper behind this course: [Steinmetz et al. (2019)](https://www.nature.com/articles/s41586-019-1787-x). Fill in this table. It is the best preparation for the finale.

# %%
reading = {
    "main claim, one sentence": "",
    "strongest figure, and why": "",
    "unit of analysis, and how many": "",
    "main comparison, and its control": "",
    "what would have proved the claim wrong": "",
    "what the abstract says that the data don't show": "",
}
print("still empty:", [k for k, v in reading.items() if not v])

# %% [markdown]
# ## 2. Do the numbers fit together?
#
# A report such as $t(18)=2.10$, $p=0.02$ contains its own check: $t$ and the degrees of freedom determine $p$. Errors of this kind are common enough that software exists to find them (*statcheck*).

# %%
def consistent(t, df, p, digits=3):
    """True if a two-sided p, rounded to `digits`, can come from t rounded to 2 digits."""
    # GAP: work out the lowest and the highest p for a t between |t| - 0.005 and |t| + 0.005. Compare the reported p with this range, allowing for its own rounding
    low = 2 * stats.t.sf(abs(t) + 0.005, df)
    high = 2 * stats.t.sf(abs(t) - 0.005, df)
    half = 0.5 * 10**-digits
    return bool(low - half <= p <= high + half)
    # END


for t, df, p, digits in ((2.10, 18, 0.050, 3), (2.10, 18, 0.02, 2), (3.50, 9, 0.007, 3), (1.80, 30, 0.04, 2)):
    print(f"t({df}) = {t:.2f}, p = {p}: {'fits' if consistent(t, df, p, digits) else 'DOES NOT FIT. The correct p is ' + format(2 * stats.t.sf(t, df), '.3f')}")
assert consistent(2.10, 18, 0.050) and not consistent(2.10, 18, 0.02, 2)

# %% [markdown]
# Look at the wrong ones. One of them is what you would get from a *one-sided* test that the paper didn't mention.
#
# ## 3. What is a significant result worth?
#
# Of all hypotheses that a field tests, let a share $\pi$ be true. With power $1-\beta$ and threshold $\alpha$, the chance that a significant finding is true follows from Bayes' rule (Case 12):
#
# $$P(\text{true}\mid p<\alpha)=\frac{(1-\beta)\,\pi}{(1-\beta)\,\pi+\alpha(1-\pi)}.$$

# %%
def chance_true(power, prior, alpha=0.05):
    # GAP: return the formula above
    return power * prior / (power * prior + alpha * (1 - prior))
    # END


assert np.isclose(chance_true(0.8, 0.5), 0.9412, atol=1e-3)
for power in (0.2, 0.5, 0.8):
    print(f"power {power:.0%}:", {f"{prior:.0%} of ideas true": f"{chance_true(power, prior):.0%}" for prior in (0.1, 0.3, 0.5)})

# %% [markdown]
# ### And its size?
#
# A small study finds an effect only when luck makes it look large. So the published size is too big, *even if the effect is real and everybody is honest*. This is called the **winner's curse**.

# %%
def published_size(n, true=0.5, studies=4000, seed=0):
    """Mean estimated effect among the significant studies, and their share. True effect in units of the spread."""
    rng = np.random.default_rng(seed)
    a, b = rng.normal(true, 1, (studies, n)), rng.normal(0, 1, (studies, n))
    # GAP: test each study (stats.ttest_ind with axis=1), and return the mean difference among those with p < 0.05 and a positive difference, and their share of all studies
    p, difference = stats.ttest_ind(a, b, axis=1).pvalue, a.mean(1) - b.mean(1)
    won = (p < 0.05) & (difference > 0)
    return difference[won].mean(), won.mean()
    # END


sizes = [5, 10, 20, 40, 80, 160]
result = [published_size(n) for n in sizes]
plt.figure(figsize=(6, 3)), plt.plot(sizes, [r[0] for r in result], "o-"), plt.axhline(0.5, color="k", ls=":"), plt.xlabel("animals in each group"), plt.ylabel("published effect"), plt.title("Simulated data. Dotted: the truth"), plt.show()
for n, (size, power) in zip(sizes, result):
    print(f"{n:4} in each group: power {power:.0%}, published effect {size:.2f} (true 0.50)")
assert result[0][0] > 1 and abs(result[-1][0] - 0.5) < 0.05

# %% [markdown]
# So if you plan a study from the effect size in a small published one, you will plan it too small.
#
# ## 4. Write
#
# **Start with the figures.** Lay them out in order, and write one sentence under each that states its finding. If these sentences alone tell the story, you have a paper.
#
# **An abstract in six sentences:**
#
# 1. The field, for any scientist.
# 2. What isn't known.
# 3. "Here we show that ..." The main result.
# 4. How you did it, with numbers.
# 5. What it rules out or changes.
# 6. Where it leads, without promises.
#
# **A results paragraph:** the question, what you did, what you found (effect, interval, test, n, unit), and what it means. In this order.
#
# This small tool finds what reviewers find first. It can't judge your science.

# %%
import re


def review(paragraph):
    """Points out what is missing or risky in a results paragraph."""
    low, notes = paragraph.lower(), []
    # GAP: append a note if there is no number of animals (such as "10 mice"), no interval ("95%" or "±"), or if "prove" or "clearly" appear
    if not re.search(r"\d+ (mice|rats|animals|monkeys|participants|people|subjects)", low):
        notes.append("How many animals or people?")
    if not re.search(r"95%|±|interval", low):
        notes.append("Give an interval, not only a p-value.")
    for word in ("prove", "clearly"):
        if word in low:
            notes.append(f'"{word}" claims more than data can give.')
    # END
    if re.search(r"p\s*[<=>]", low) and not re.search(r"test|anova|permut|shuffl|bootstrap|model", low):
        notes.append("Which test gave this p?")
    if re.search(r"\b(causes?|drives?|controls?)\b", low) and not re.search(r"inactivat|silenc|stimulat|random", low):
        notes.append("A causal word without an intervention.")
    return notes


weak = "Visual cortex clearly drives the decision (p = 0.003). This proves its role."
better = "In 10 mice, choice could be decoded from visual cortex with 71% balanced accuracy (95% interval 65 to 77%; permutation test within stimulus conditions, p = 0.003, unit: mouse)."
for text in (weak, better):
    print(review(text) or "no complaints", "<-", text[:60], "...")
assert len(review(weak)) >= 5 and not review(better)

# %% [markdown]
# (Both sentences are invented examples.)
#
# ## 5. Defend it: the reviewer
#
# A good answer to a reviewer has three parts: **thank and restate** the point, say **what you did** (a new analysis beats an argument), and show **where the text changed**. If you disagree, give evidence, and name the limit in the paper anyway.
#
# > *Reviewer: The decoder may read movement and not choice.*
# >
# > We agree that movement is the main alternative. We repeated the decoding with activity before the first wheel movement only (new Figure 3c). [Result with numbers.] We now state in the Discussion that small movements that the wheel doesn't record can't be ruled out.
#
# ## Your turn
#
# 1. Take your write-up from Case 8, and run it through `review`. Then rewrite it with the four-part order.
# 2. Write a review of the abstract of a recent paper in your field: its claim, its best evidence, one alternative explanation, and one analysis that would decide.
# 3. Exchange write-ups with somebody. Each of you writes one major and one minor point. Answer both.
