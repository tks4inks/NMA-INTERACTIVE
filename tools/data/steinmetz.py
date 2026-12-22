"""Makes the small files in research/data/ from the recordings of Steinmetz and colleagues (2019), DANDI 000017.

Run: python tools/data/steinmetz.py research/data       (needs numpy, h5py and remfile; reads a few GB)
"""

import csv
import json
import sys
import urllib.request
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import h5py
import numpy as np
import remfile

LIST = "https://dandiarchive.s3.amazonaws.com/dandisets/000017/draft/assets.jsonld"
FINE = {"Cori_2016-12-18", "Lederberg_2017-12-05"}  # sessions saved with 10 ms time bins
START, STOP, BIN = -0.5, 1.5, 0.01  # seconds around the moment the pictures appear


def place(text):
    """The brain area in an electrode's location, which may be plain text or JSON."""
    text = text.decode() if isinstance(text, bytes) else str(text)
    try:
        return json.loads(text.replace("'", '"')).get("allen_ontology", text)
    except (ValueError, AttributeError):
        return text


def read(asset):
    mouse, date = asset["path"].split("/")[1].removeprefix("sub-").removesuffix(".nwb").split("_ses-")
    name = f"{mouse}_{date[:4]}-{date[4:6]}-{date[6:8]}"
    url = next(u for u in asset["contentUrl"] if "s3.amazonaws" in u)
    with h5py.File(remfile.File(url), "r") as f:
        t = {k: f["intervals/trials"][k][:] for k in f["intervals/trials"]}
        units = f["units"]
        good = units["phy_annotations"][:] >= 2  # 0 and 1 are noise and unsorted cells
        location = f["general/extracellular_ephys/electrodes/location"][:]
        probe_of_site = f["general/extracellular_ephys/electrodes/group_name"][:].astype(str)
        probe_of_unit = np.array([f[r].name.split("/")[-1] for r in units["electrode_group"][:]])
        peak = units["peak_channel"][:].ravel()
        ends = units["spike_times_index"][:].astype(np.int64)
        spikes = units["spike_times"][:]
    area = []
    for probe, channel in zip(probe_of_unit, peak):
        sites = np.flatnonzero(probe_of_site == probe)
        area.append(place(location[sites[min(max(channel - 1, 0), len(sites) - 1)]]))  # channels count from 1
    starts = np.r_[0, ends[:-1]]
    keep = np.flatnonzero(good)
    trains = [np.sort(spikes[starts[i] : ends[i]]) for i in keep]
    onset = t["visual_stimulus_time"]
    count = lambda a, b: np.stack([np.searchsorted(s, onset + b) - np.searchsorted(s, onset + a) for s in trains])
    out = {"name": name, "mouse": mouse, "trials": t, "area": np.array(area)[keep], "before": count(-0.2, 0.0), "after": count(0.05, 0.25)}
    if name in FINE:
        edges = START + BIN * np.arange(round((STOP - START) / BIN) + 1)
        out["fine"] = np.stack([np.diff(np.searchsorted(s, onset[:, None] + edges), axis=1) for s in trains])
    print(name, len(onset), "trials", len(keep), "cells", flush=True)
    return out


def main(folder):
    folder = Path(folder)
    assets = sorted(json.load(urllib.request.urlopen(LIST)), key=lambda a: a["path"])
    with ProcessPoolExecutor(4) as pool:
        sessions = list(pool.map(read, assets))
    with open(folder / "choices.csv", "w", newline="") as out:
        w = csv.writer(out)
        w.writerow("mouse session trial included left right choice reward reaction".split())
        for s in sessions:
            t = s["trials"]
            for i in range(len(t["start_time"])):
                # In the source, +1 is a left choice. Here, +1 is right, which is easier to remember.
                w.writerow([s["mouse"], s["name"], i, int(t["included"][i]), t["visual_stimulus_left_contrast"][i], t["visual_stimulus_right_contrast"][i],
                            int(-t["response_choice"][i]), int(t["feedback_type"][i] > 0), round(float(t["response_time"][i] - t["go_cue"][i]), 4)])
    small = {}
    for s in sessions:
        for k in ("before", "after"):
            small[f"{s['name']}|{k}"] = np.minimum(s[k], 255).astype(np.uint8)
        small[f"{s['name']}|area"] = s["area"].astype("U8")
    np.savez_compressed(folder / "counts.npz", **small)
    for s in sessions:
        if "fine" in s:
            t = s["trials"]
            np.savez_compressed(folder / f"session_{s['name']}.npz", spikes=np.minimum(s["fine"], 255).astype(np.uint8), area=s["area"].astype("U8"),
                                left=t["visual_stimulus_left_contrast"], right=t["visual_stimulus_right_contrast"], choice=-t["response_choice"].astype(int),
                                reward=(t["feedback_type"] > 0), included=t["included"], go=t["go_cue"] - t["visual_stimulus_time"],
                                response=t["response_time"] - t["visual_stimulus_time"], start=START, bin=BIN)


if __name__ == "__main__":
    main(sys.argv[1])
