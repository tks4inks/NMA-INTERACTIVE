# Research level (Level 2): plan and saved state

The owner approved building the whole research level on 22 December 2026. The course as it was is Level 1 and stays
unchanged. Level 2 adds a harder project to each case, for graduate students who want to do research.
The reasons are in the assessment: https://claude.ai/artifact/VAZB91xHsV8mHGLDgQ2QRT

**To resume:** find the first stage below that isn't done, continue from its notes, and push after every finished notebook.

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
| 1 | Real data prepared, notebook builder | In progress. Sources found, nothing prepared yet |
| 2 | Support units: S1 statistics for grouped data, S2 research programming, S3 papers | Not started |
| 3 | Cases 1 to 5: describe real neurons; fit choices across mice; analysis plan and recovery; decision model against theory; Hodgkin-Huxley and a balanced network | Not started |
| 4 | Cases 6 to 10: stability and bifurcation; real local field potentials; spikes and choices with GLMs; hidden dimensions; PyTorch networks | Not started |
| 5 | Cases 11 to 15: recurrent networks and comparison with brains; Bayesian observers; Kalman and hidden Markov models; learning models with recovery; causal design | Not started |
| 6 | Finale: reproduce a published figure, then a new question | Not started |
| 7 | Research page on the site, tests, one pull request | Not started |

## Data that can be reached from the cloud container

`osf.io`, `api.dandiarchive.org` and figshare are blocked, but DANDI's own storage is not:

- File lists: `https://dandiarchive.s3.amazonaws.com/dandisets/<number>/draft/assets.jsonld`. Each entry's `contentUrl` has the file's address.
- **000017**, Steinmetz and colleagues 2019: 39 NWB files, 10 mice, licence CC BY 4.0 (checked in `dandiset.jsonld`).
- **000021**, Allen Institute Visual Coding: licence CC BY 4.0 (checked). For orientation tuning and natural images, Cases 10 and 11.
- Large files can be read in part with `remfile` and `h5py`, without downloading them whole.

PyTorch comes from PyPI (`pip install torch`), because download.pytorch.org is blocked.
