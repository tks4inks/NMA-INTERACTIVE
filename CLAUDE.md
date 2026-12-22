# NMA Interactive

A free website that teaches Neuromatch Academy's Computational Neuroscience course to people with no
technical background, as a clue-based investigation.

At the start of a session, read `docs/BUILD_PROMPT.md` (the design) and `docs/PROGRESS.md` (where we are).
All phases are built. Open a pull request for each change, and never merge it yourself.

## Commands

- `npm run dev`: run the site locally
- `npm run check`: types, lint, unit and content tests
- `npm run e2e`: build the site, then test it in a browser
- `npm run build`: build the site into `dist/`

## Where things are

- `content/`: teaching content as typed data. No teaching text in components, apart from page introductions.
- `src/engine/`: schemas that enforce the teaching rules, and course logic
- `src/app/`: pages, layout and theme
- `content/build.ts`: short helpers for writing lessons. `content/prep/exercises.ts` has the same for practice.
- `content/intros.ts` and `content/intros/`: words of the animated intro before each lesson. After changing them, run `tools/intros/record.py`.
- `src/intro/kit.tsx`: pictures for intros. Check them with `node tools/intros/sheet.mjs sheet.png C1 C2`.
- `src/python/`: Python in the browser. After changing a program in `src/labs/tracer/`, run `node tools/python/trace.mjs`.
- `content/cases/`: one file per case, with its lessons, clue board, report page, mix-ups and words. `content/finale.ts` is the last project.
- `content/settings.ts`: the switch that locks the main course until the Prep Course is done.
- `src/labs/`: labs and their simulations. Most use `makeLab` in `make.tsx`, with `Chart` and `Heat` from `src/components/`. Register new labs in `registry.ts`.
- `src/report/figures.tsx`: the picture on each page of the Case Report.
- `research/`: the research level. Sources in `research/src/`, recordings in `research/data/`. After changing a source, run
  `python tools/research/build.py c08 --run`. Its texts for the site are in `content/research.ts`. See `docs/RESEARCH_LEVEL.md`.
- To open a track or case on the map, set `status: "open"` in `content/course-map.ts`.

## Writing rules

- Plain English that a 14-year-old could follow. Sentences average under 18 words.
- At most 120 words on screen before the learner does something.
- Define every technical word at first use, in the same sentence, and add it to the glossary.
- Use one everyday comparison per idea. Then say where the comparison breaks down.
- Never write "simply", "just", "obviously", "clearly" or "trivial".
- Say "we don't know" where the science is unsettled. A model that fits is not proof that the brain works
  that way.
- Write original explanations. Adapt NMA's ideas and exercises with credit, rather than pasting its text.

## Working rules

- Every lesson and case opens with an animated intro of under a minute (build prompt, section 3.4). Never draw
  people in it. Use charts, objects and short descriptions.
- Read the NMA notebook before writing its case.
- Never weaken a schema rule or a test to make content pass. Fix the content.
- Label simulated data "Simulated data" on the lab itself.
- `--accent` in `src/app/theme.css` is only for things the learner can move or press.
- The owner is not technical. Tell them what to try in plain English, and don't ask them to read code.
- Update `docs/PROGRESS.md` before ending a session.
