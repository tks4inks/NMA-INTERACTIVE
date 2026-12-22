# Research data

All files here are **real data**, from two published sources.

## Ten mice choosing between left and right (Steinmetz and colleagues)

`choices.csv`, `counts.npz` and `session_*.npz` were made from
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

## One mouse looking at pictures (Allen Institute)

The four `allen_*.npz` files were made from session 719161530 (mouse 703279277) of
[DANDI 000021](https://dandiarchive.org/dandiset/000021) by `tools/data/allen.py` on 22 December 2026.

- **Source:** Allen Institute for Brain Science, Visual Coding: Neuropixels. Described in Siegle, J. H. and colleagues (2021). Survey of
  spiking in the mouse visual system reveals functional hierarchy. *Nature*, 592, 86-92. https://doi.org/10.1038/s41586-020-03171-x
- **Licence:** [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- **Changes:** only cells in visual areas (names with `VIS`, `LGd`, `LP`) and hippocampus (`CA1`) were kept, if they were marked "good" and had
  ISI violations below 0.5, a presence ratio above 0.9 and an amplitude cutoff below 0.1. Spikes were counted in windows. The field
  potential was rounded to whole microvolts.

| File | Content |
|---|---|
| `allen_gratings.npz` | Moving stripes. `counts`: spikes of each cell (rows) in each trial (columns) from 0 to 2 s. Also `area`, `orientation` (degrees), `frequency` (Hz) and `speed` (running, cm/s). A blank screen has NaN |
| `allen_static.npz` | Still stripes. `counts` from 0.03 to 0.28 s, with `orientation`, `spatial` (stripes per degree), `phase` and `speed` |
| `allen_scenes.npz` | Natural pictures. `counts` from 0.03 to 0.28 s, with `image` (its number, -1 for a blank screen) and `speed`. The pictures are not included |
| `allen_lfp.npz` | 300 s without pictures. `VISp` and `CA1`: field potential of one channel in each area, in microvolts, with its sampling rate `*_fs`. `*_spikes` and `*_cells`: spike times and the cell of each. `running` and `running_time` |

The channel in each area is the one that varied most among five. Two other probes that cross CA1 hold only zeros in the published files.
The spikes of CA1 come from all probes, so many of those cells were far from the channel.
