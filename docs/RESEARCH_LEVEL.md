# Research level (Level 2): plan and saved state

The owner approved building the whole research level on 22 December 2026. The course as it was is Level 1 and stays
unchanged. Level 2 adds a harder project to each case, for graduate students who want to do research.
The reasons are in the assessment: https://claude.ai/artifact/VAZB91xHsV8mHGLDgQ2QRT

All stages are built. What is left is at the end of this file.

## Design

- One Python notebook for each case, opened in Google Colab from this repository. Colab links work only after a merge to main.
- Each notebook has four parts: the mathematics (derived), build it (from scratch, then against the standard tool),
  use it on real data, and defend it (checks that could sink the result, then a short written result).
- Sources live in `research/src/` and make a learner version (gaps, checks, hints) and a solution version in `research/notebooks/`.
- Small prepared recordings live in `research/data/`, each with a note on source, licence and changes.
  Notebooks load them from raw.githubusercontent.com, so they don't use Netlify traffic.
- The site gets a "Research" page that lists the projects, and a link from each case. The writing rules for 14-year-olds
  apply to that page. Notebooks may use graduate-level terms, but define them at first use.
- Every solution notebook is run from start to end before it is committed. Never write a result into the text that the run did not give.
- Label every dataset "Real data" or "Simulated data".

## Stages

| Stage | Content | Status |
|---|---|---|
| 1 | Real data and the notebook builder: `tools/data/`, `tools/research/build.py` | Done |
| 2 | Support units: statistics, research programming, papers (`s1` to `s3`) | Done |
| 3 to 5 | A project for each of the 15 cases (`c01` to `c15`) | Done |
| 6 | Finale (`finale_project`) | Done |
| 7 | Research page: `src/app/Research.tsx`, texts in `content/research.ts`, tests in `tests/content/research.test.ts` | Done |

## Data that can be reached from the cloud container

`osf.io`, `api.dandiarchive.org` and figshare are blocked, but DANDI's own storage is not:

- File lists: `https://dandiarchive.s3.amazonaws.com/dandisets/<number>/draft/assets.jsonld`. Each entry's `contentUrl` has the file's address.
- **000017**, Steinmetz and colleagues 2019: 39 NWB files, 10 mice, licence CC BY 4.0 (checked in `dandiset.jsonld`).
- **000021**, Allen Institute Visual Coding: licence CC BY 4.0 (checked). For orientation tuning and natural images, Cases 10 and 11.
- Large files can be read in part with `remfile` and `h5py`, without downloading them whole.

PyTorch comes from PyPI (`pip install torch`), because download.pytorch.org is blocked.

## Working on notebooks

- Set up: `pip install numpy scipy scikit-learn matplotlib h5py remfile statsmodels pandas nbformat nbclient ipykernel torch`.
- `python tools/research/build.py c08 --run` builds a notebook in both versions and runs the solution. Read the printed results, and make the
  text agree with them. Keep each run under a minute or so.
- Each notebook starts with the same `fetch` function, which uses `research/data/` when it is there and downloads otherwise.
- Gaps must be whole statements. The builder stops if the learner's version doesn't compile.

## What the runs found

These are results of our own analyses, not published findings. The texts of the notebooks depend on them.

- **Case 8:** early activity (0.05 to 0.25 s) predicts the choice at about 70%, but no better than same-picture shuffles. Later activity
  (0.3 to 0.5 s) does beat them.
- **Case 10:** networks beat a linear regression on the direction by far, but not a linear classifier.
- **Case 11:** the untrained network resembles visual cortex more than the trained one.
- **Case 13:** a hidden Markov model prefers many states even for smooth data without states.
- **Finale:** the published behaviour numbers come out exactly with the `included` trials. Activity before the pictures predicts misses
  (mean AUC 0.60, shifted misses 0.47), about as well as whether the last trial was a miss (0.61).

## Still open

- Nobody has worked through the notebooks yet. A graduate student should try some, and say where they get stuck.
- The Colab links were not tried from the cloud container, and work only after the merge to main.
- No expert has reviewed the mathematics or the analyses.
