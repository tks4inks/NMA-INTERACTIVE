"""Makes allen_*.npz in research/data/ from one session of the Allen Institute's Visual Coding recordings, DANDI 000021.

Run: python tools/data/allen.py research/data       (needs numpy, h5py and remfile; reads parts of files of several GB)
"""

import json
import sys
import urllib.request
from pathlib import Path

import h5py
import numpy as np
import remfile

LIST = "https://dandiarchive.s3.amazonaws.com/dandisets/000021/draft/assets.jsonld"
SESSION = "sub-703279277/sub-703279277_ses-719161530"
LFP = {"VISp": "729445652", "CA1": "729445648"}  # a probe that crosses each area. Two other probes have no field potential
SECONDS = 300


def main(folder):
    folder = Path(folder)
    urls = {a["path"]: next(u for u in a["contentUrl"] if "s3.amazonaws" in u) for a in json.load(urllib.request.urlopen(LIST))}
    f = h5py.File(remfile.File(urls[f"{SESSION}.nwb"]), "r")
    sites = f["general/extracellular_ephys/electrodes"]
    where = dict(zip(sites["id"][:], sites["location"][:].astype(str)))
    u = f["units"]
    area = np.array([where[i] for i in u["peak_channel_id"][:]])
    # The Allen Institute's own default limits for a well-isolated cell
    good = (u["quality"][:].astype(str) == "good") & (u["isi_violations"][:] < 0.5) & (u["presence_ratio"][:] > 0.9) & (u["amplitude_cutoff"][:] < 0.1)
    wanted = good & (np.char.startswith(area, "VIS") | np.isin(area, ["LGd", "LP", "CA1"]))
    ends = u["spike_times_index"][:].astype(np.int64)
    starts = np.r_[0, ends[:-1]]
    spikes = u["spike_times"][:]
    cells = np.flatnonzero(wanted)
    trains = [np.sort(spikes[starts[i] : ends[i]]) for i in cells]
    area = area[cells]
    print(len(cells), "cells", dict(zip(*np.unique(area, return_counts=True))), flush=True)
    running, moments = f["processing/running/running_speed/data"][:], f["processing/running/running_speed/timestamps"][:]
    moments = moments if moments.ndim == 1 else moments[0]
    running = running if running.ndim == 1 else running.ravel()[: len(moments)]

    def count(t0, a, b):
        return np.minimum(np.stack([np.searchsorted(s, t0 + b) - np.searchsorted(s, t0 + a) for s in trains]), 65535).astype(np.uint16)

    def speed(t0, a, b):
        return np.array([running[np.searchsorted(moments, t + a) : np.searchsorted(moments, t + b) + 1].mean() for t in t0], np.float32)

    def number(x):
        return np.array([np.nan if v in (b"null", b"", b"N/A", "null", "", "N/A") else float(v) for v in x]) if x.dtype.kind in "OS" else x.astype(float)

    bad = np.column_stack([f["intervals/invalid_times/start_time"][:], f["intervals/invalid_times/stop_time"][:]])
    g = f["intervals/drifting_gratings_presentations"]
    t0 = g["start_time"][:]
    np.savez_compressed(folder / "allen_gratings.npz", counts=count(t0, 0, 2.0), area=area, orientation=number(g["orientation"][:]), frequency=number(g["temporal_frequency"][:]),
                        speed=speed(t0, 0, 2.0), seconds=2.0)
    g = f["intervals/static_gratings_presentations"]
    t0 = g["start_time"][:]
    np.savez_compressed(folder / "allen_static.npz", counts=count(t0, 0.03, 0.28).astype(np.uint8), area=area, orientation=number(g["orientation"][:]),
                        spatial=number(g["spatial_frequency"][:]), phase=number(g["phase"][:]), speed=speed(t0, 0, 0.25))
    g = f["intervals/natural_scenes_presentations"]
    t0 = g["start_time"][:]
    np.savez_compressed(folder / "allen_scenes.npz", counts=count(t0, 0.03, 0.28).astype(np.uint8), area=area, image=number(g["frame"][:]).astype(int), speed=speed(t0, 0, 0.25))
    g = f["intervals/spontaneous_presentations"]
    a, b = g["start_time"][:], g["stop_time"][:]
    print("spontaneous periods:", np.round(b - a), "invalid:", bad)
    k = int(np.argmax(b - a))
    start, stop = a[k] + 0.5, min(a[k] + 0.5 + SECONDS, b[k])
    out = {"seconds": stop - start}
    for name, probe in LFP.items():
        q = h5py.File(remfile.File(urls[f"{SESSION}_probe-{probe}_ecephys.nwb"]), "r")
        lfp = q[f"acquisition/probe_{probe}_lfp/probe_{probe}_lfp_data"]
        table = q["general/extracellular_ephys/electrodes"]
        channels = np.flatnonzero(table["location"][:].astype(str)[lfp["electrodes"][:]] == name)
        t = lfp["timestamps"][:]
        i, j = np.searchsorted(t, [start, stop])
        # Some channels are switched off or serve as the reference, and hold zeros. Take the liveliest of five.
        tries = [lfp["data"][i:j, c] for c in channels[np.linspace(0, len(channels) - 1, 5).astype(int)]]
        x = max(tries, key=np.std)
        out[f"{name}_fs"] = 1 / np.median(np.diff(t[i:j]))
        out[name] = np.round(x * 1e6).astype(np.int16)  # microvolts
        mine = [s[(s >= start) & (s < stop)] - start for s, w in zip(trains, area) if w == name]
        out[f"{name}_spikes"] = np.round(np.concatenate(mine), 5)
        out[f"{name}_cells"] = np.concatenate([np.full(len(s), c) for c, s in enumerate(mine)]).astype(np.uint16)
        print(name, out[name].shape, "fs", out[f"{name}_fs"], "SD", x.std() * 1e6, "microvolt,", len(mine), "cells", flush=True)
    m = (moments >= start) & (moments < stop)
    out["running"], out["running_time"] = running[m].astype(np.float32), (moments[m] - start).astype(np.float32)
    np.savez_compressed(folder / "allen_lfp.npz", **out)


if __name__ == "__main__":
    main(sys.argv[1])
