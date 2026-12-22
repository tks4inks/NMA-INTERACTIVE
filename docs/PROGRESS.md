# Progress

| Phase | Status |
|---|---|
| 0. Foundations | Done. Live at https://tks4inks.github.io/NMA-INTERACTIVE/ since 22 December 2026 |
| 1. Engine and first tracks | Track A and the engine are live, with redrawn cartoons and new voices. **Next: Track B, Numbers and pictures** |
| 2 to 11 | Not started |

## Decisions

- **TypeScript 6.0, not 7.** typescript-eslint 8.77 supports TypeScript below 6.1. Upgrade when it allows it.
- **Playwright is pinned to 1.63.0**, because the cloud container's built-in browser matches that version.
- **Map content is data** in `content/course-map.ts`, checked by `src/engine/map-schema.ts`. Only the map has a
  schema so far. The investigation schema in section 7.3 belongs to Phase 1.
- **Case 8's first question** now reads "What did this cell see a moment ago?", because the writing rules ban
  "just". The build prompt still has the old wording.
- **Source links go to NMA's notebooks on GitHub**, whose paths were checked against a clone.
- **Netlify is the second host.** `netlify.toml` holds its settings. The owner connects the repository on Netlify's
  website. GitHub Pages stays on until the owner retires it. Netlify's free plan has 300 credits a month, a live
  update uses 15, and the site pauses at zero. Progress is saved per address, so it does not follow a learner who
  switches.
- **No "Continue" button yet.** Section 9 asks for one, but there is nothing to continue to until Phase 1.
- **Publishing has separate build and deploy jobs.** In one job, the first publish failed because GitHub had not
  registered the upload yet, and re-running it failed because there were then two uploads.

- **Phase 1 is split.** The first pull request has every beat type except code, hints, practice, the clue board, the
  Checkpoint, progress, glossary, cartoons and Track A. Track B needs the `Equation` component (section 6.1) and the
  equation part of the "name" beat, which are not built yet.
- **Cartoons are drawn live, not filmed.** The drawings follow the sound file's clock, so they stay sharp and add
  at most 400 kB per lesson. They keep one set of picture-book colours in both themes.
- **The voices changed from Kokoro to Supertonic**, after the owner found the first ones metallic. It records at
  44 kHz rather than 24. Each line is read up to six times, and a speech recogniser picks the clearest reading. Claude
  cannot hear the result, so the owner judges how human it sounds.
- **A Checkpoint counts first answers.** Hints one to three are free, and opening the walkthrough first counts as a miss.
- **The second-look questions** stay in Phase 3, as planned.

## Open problems

- **NMA's videos were not watched.** Track A's NMA tutorials are videos, and the cloud environment blocks YouTube. The
  lessons follow the video topics and general neuroscience knowledge. Someone should compare them with the videos.
- **Nobody has playtested Track A yet.** Section 12 asks for a playtest after Phase 1.

- The pre-course's README says CC BY 4.0 but its `LICENSE.md` holds the MIT text. See `ATTRIBUTION.md`.
- On 22 December 2026 the cloud environment blocked `cdn.jsdelivr.net` (needed in Phase 2 to test Python), and
  `osf.io` and `api.dandiarchive.org` (needed from Phase 6 for real recordings). The owner can allow them.
