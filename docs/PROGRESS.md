# Progress

| Phase | Status |
|---|---|
| 0. Foundations | Done. Live at https://tks4inks.github.io/NMA-INTERACTIVE/ since 22 December 2026 |
| 1. Engine and first tracks | Track A is live. Track B, Numbers and pictures, is in a pull request. Once it is merged, Phase 1 is done |
| 2. Python in the browser and Track C | **Next**, when the owner says go |
| 3 to 11 | Not started |

## Decisions

- **TypeScript 6.0, not 7.** typescript-eslint 8.77 supports TypeScript below 6.1. Upgrade when it allows it.
- **Playwright is pinned to 1.63.0**, because the cloud container's built-in browser matches that version.
- **Map content is data** in `content/course-map.ts`, checked by `src/engine/map-schema.ts`. Only the map has a
  schema so far. The investigation schema in section 7.3 belongs to Phase 1.
- **Case 8's first question** now reads "What did this cell see a moment ago?", because the writing rules ban
  "just". The build prompt still has the old wording.
- **Source links go to NMA's notebooks on GitHub**, whose paths were checked against a clone.
- **No "Continue" button yet.** Section 9 asks for one, but there is nothing to continue to until Phase 1.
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

## Open problems

- **NMA's videos were not watched.** Track A's NMA tutorials are videos, and the cloud environment blocks YouTube. The
  lessons follow the video topics and general neuroscience knowledge. Someone should compare them with the videos.
- **Nobody has playtested Tracks A and B yet.** Section 12 asks for a playtest after Phase 1.

- The pre-course's README says CC BY 4.0 but its `LICENSE.md` holds the MIT text. See `ATTRIBUTION.md`.
- On 22 December 2026 the cloud environment blocked `cdn.jsdelivr.net` (needed in Phase 2 to test Python), and
  `osf.io` and `api.dandiarchive.org` (needed from Phase 6 for real recordings). The owner can allow them.
