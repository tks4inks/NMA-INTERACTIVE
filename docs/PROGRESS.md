# Progress

| Phase | Status |
|---|---|
| 0. Foundations | Done. Live at https://tks4inks.github.io/NMA-INTERACTIVE/ since 22 December 2026 |
| 1. Engine and first tracks | Done. Tracks A and B are live |
| 2 to 11 | Tracks C to G, the Qualifying Case and Cases 1 to 15, the finale, the printable report and the certificate are live |
| Research level | Built on 22 December 2026: 19 Python notebooks and a Research page. Waits for the owner to merge it. See `docs/RESEARCH_LEVEL.md` |

**Next:** after the merge, open one research project in Colab from the live site. The course still needs a playtest with real learners
(section 12 of the build prompt), and the research level needs one with a graduate student.

## Decisions

- **TypeScript 6.0, not 7.** typescript-eslint 8.77 supports TypeScript below 6.1. Upgrade when it allows it.
- **Playwright is pinned to 1.63.0**, because the cloud container's built-in browser matches that version.
- **Map content is data** in `content/course-map.ts`, checked by `src/engine/map-schema.ts`. Only the map has a
  schema so far. The investigation schema in section 7.3 belongs to Phase 1.
- **Case 8's first question** now reads "What did this cell see a moment ago?", because the writing rules ban
  "just". The build prompt still has the old wording.
- **Source links go to NMA's notebooks on GitHub**, whose paths were checked against a clone.
- **Netlify is the second host.** The course is live at https://nma-interactive.netlify.app since 22 December 2026, with
  its settings in `netlify.toml`. GitHub Pages stays on until the owner retires it. Netlify's free plan has 300 credits a month, a live
  update uses 15, and the site pauses at zero. Progress is saved per address, so it does not follow a learner who
  switches.
- **Publishing has separate build and deploy jobs.** In one job, the first publish failed because GitHub had not
  registered the upload yet, and re-running it failed because there were then two uploads.

- **Phase 1 was split.** Track A came with the lesson engine. Track B came with the `Equation` component (section 6.1)
  and seven more labs. Every beat type except code is built.
- **Equations are plain pieces of text, not TeX.** Each symbol is a button that says what it means and lights up its
  slider in the lab. No Track A or B formula needs more. Add a maths typesetter when a fraction or matrix does.
- **Only B3, B5, B6 and B7 show an equation.** The other Track B ideas have no formula worth naming.
- **Intros show no people.** The owner asked for charts, objects and short descriptions instead of characters on
  22 December 2026. The two voices stay, but neither is drawn. See section 3.4 of the build prompt.
- **Intros are drawn live, not filmed.** The drawings follow the sound file's clock, so they stay sharp and add
  at most 400 kB per lesson. They keep one set of picture-book colours in both themes.
- **The voices changed from Kokoro to Supertonic**, after the owner found the first ones metallic. It records at
  44 kHz rather than 24. Each line is read up to six times, and a speech recogniser picks the clearest reading. Claude
  cannot hear the result, so the owner judges how human it sounds.
- **A Checkpoint counts first answers.** Hints one to three are free, and opening the walkthrough first counts as a miss.
- **The second-look questions** stay in Phase 3, as planned.
- **Phases run on without stopping.** On 22 December 2026 the owner asked for the whole course. This replaces the
  "one phase per session" rule for that work. Each push is grouped into as few pull requests as possible,
  because Netlify limits how often the site can be published.
- **Everything is open.** Checkpoints are recommended, not required. The owner has not confirmed this yet. To lock the
  main course until the Prep Course is done, set `LOCKED_DOOR` in `content/settings.ts` to true.
- **Python runs in the learner's browser** with Pyodide, downloaded from cdn.jsdelivr.net on first use. Code runs in
  a worker, so an endless loop is stopped after 10 seconds. If Python can't load, the same task becomes a sorting puzzle.
- **Every program is run by the tests**, in the same Python the learner gets: `tests/content/python.test.ts`. It
  downloads NumPy and others from jsdelivr. Without that, unpack a full Pyodide release from GitHub and set
  `NMA_PYODIDE` to its folder. The browser tests use the same setting.
- **A Checkpoint in a long track asks one task per skill**, so it stays under 15. A learner with 80% who missed a
  skill gets one more task for each, straight away.

- **The research level runs in Google Colab, not on the site.** PyTorch doesn't run in the browser, and learners should practise with the
  tools of real research. The notebooks and recordings load from GitHub, so they use no Netlify traffic.
- **No real recordings in Level 1.** Real data can be reached through DANDI's storage (see `docs/RESEARCH_LEVEL.md`), but so far every lab uses
  simulated data and says so. Cases 8, 9, 10 and the finale share one made-up recording: `src/labs/cases/recording.ts`.
- **Most labs from Track D on are written with `makeLab`** in `src/labs/make.tsx`: controls, a picture and three requests.
  A test uses each request's `solve` to prove that it can be met, and that it isn't met beforehand.
- **Each case has one intro**, before its first investigation. The finale has its own.
- **Case 3 has more investigations than NMA has tutorials**, because asking a good question needed its own lesson.
- **The certificate is the same for every result**, and says that it isn't issued by Neuromatch Academy. The name stays
  in the browser.

## Open problems

- **The finale's recording has no link between hard pictures and decoder mistakes**, since the neurons follow the choice
  only. A learner who asks "which trials fool the decoder?" finds that its own doubt predicts mistakes. Real data may differ.

- **NMA's videos were not watched.** Track A's NMA tutorials are videos, and the cloud environment blocks YouTube. The
  lessons follow the video topics and general neuroscience knowledge. Someone should compare them with the videos.
- **Nobody has playtested the course yet.** Section 12 asks for it.

- The pre-course's README says CC BY 4.0 but its `LICENSE.md` holds the MIT text. See `ATTRIBUTION.md`.
- On 22 December 2026 the cloud environment blocked `cdn.jsdelivr.net` (worked around with `NMA_PYODIDE`), and
  `osf.io` and `api.dandiarchive.org` (needed for real recordings). The owner can allow them.
