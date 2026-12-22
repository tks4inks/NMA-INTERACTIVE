# Progress

| Phase | Status |
|---|---|
| 0. Foundations | Done. Live at https://tks4inks.github.io/NMA-INTERACTIVE/ since 22 December 2026 |
| 1. Engine and first tracks | Next |
| 2 to 11 | Not started |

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

## Open problems

- The pre-course's README says CC BY 4.0 but its `LICENSE.md` holds the MIT text. See `ATTRIBUTION.md`.
- On 22 December 2026 the cloud environment blocked `cdn.jsdelivr.net` (needed in Phase 2 to test Python), and
  `osf.io` and `api.dandiarchive.org` (needed from Phase 6 for real recordings). The owner can allow them.
