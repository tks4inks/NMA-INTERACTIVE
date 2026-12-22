# Research data

All files here are **real data**: recordings of ten mice choosing between left and right, made from
[DANDI 000017](https://dandiarchive.org/dandiset/000017) by `tools/data/steinmetz.py` on 22 December 2026.

- **Source:** Steinmetz, N. A., Zatka-Haas, P., Carandini, M. and Harris, K. D. (2019). Distributed coding of choice, action and
  engagement across the mouse brain. *Nature*, 576, 266-273. https://doi.org/10.1038/s41586-019-1787-x
- **Licence:** [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- **Changes:** only cells with `phy_annotations` of 2 or more were kept. Spikes were counted in time windows around the moment the
  pictures appear. The sign of the choice was turned round, so that +1 is right. Counts above 255 would be cut to 255.

| File | Content |
|---|---|
| `choices.csv` | Every trial of all 39 sessions. `choice`: -1 left, 0 no turn, +1 right. `reaction`: seconds from the go sound to the response |
| `counts.npz` | For each session: `<session>\|before` and `<session>\|after`, spikes of each cell (rows) in each trial (columns) from -0.2 to 0 s and from 0.05 to 0.25 s. `<session>\|area` has the brain area of each cell |
| `session_*.npz` | Two sessions in detail. `spikes` is cells by trials by time, in steps of 10 ms from -0.5 to 1.5 s |

The area name `root` means that a cell was not placed in a named area.
