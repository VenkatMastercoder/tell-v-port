"""
Paper figures from results/*.json (run the experiments first).

    python3 -m venv ../.venv-docs && ../.venv-docs/bin/pip install matplotlib reportlab
    ../.venv-docs/bin/python experiments/figures.py

Writes figures/*.png (300 dpi, for the report and slides) and figures/*.pdf (vector, for LaTeX).
Every figure is simulation output; captions in docs/PAPER_GUIDE.md say so.
"""
import json
import math
import os

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RES = os.path.join(ROOT, "results")
OUT = os.path.join(ROOT, "figures")
os.makedirs(OUT, exist_ok=True)

# validated categorical palette (light), fixed order; Ours always slot 1
C = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"]
GRAY = "#8a8a8a"
TEXT = "#191919"
TEXT2 = "#666666"

plt.rcParams.update({
    "font.family": "serif",
    "font.size": 8,
    "axes.titlesize": 8,
    "axes.labelsize": 8,
    "legend.fontsize": 7,
    "xtick.labelsize": 7,
    "ytick.labelsize": 7,
    "axes.edgecolor": "#bbbbbb",
    "axes.labelcolor": TEXT,
    "xtick.color": TEXT2,
    "ytick.color": TEXT2,
    "axes.grid": True,
    "grid.color": "#e6e6e6",
    "grid.linewidth": 0.6,
    "axes.spines.top": False,
    "axes.spines.right": False,
    "lines.linewidth": 1.6,
    "savefig.bbox": "tight",
    "savefig.dpi": 300,
})
ONE_COL = 3.5  # IEEE column width, inches


def load(name):
    with open(os.path.join(RES, f"{name}.json")) as f:
        return json.load(f)


def save(fig, name):
    for ext in ("png", "pdf"):
        fig.savefig(os.path.join(OUT, f"{name}.{ext}"))
    plt.close(fig)
    print("wrote figures/" + name + ".{png,pdf}")


def mean(v):
    return sum(v) / len(v)


SHORT = {
    "ours": "Ours",
    "centroid": "Weighted centroid",
    "proximity": "Proximity",
    "fingerprint": "Fingerprint kNN",
    "graph_pf": "Graph PF (static)",
    "trilat_kf_cal": "Trilat.+KF+kiosk cal.",
    "trilat_kf": "Trilat.+KF",
    "free_pf": "Free-space PF",
    "trilat": "Trilateration",
    "oracle": "Oracle channel",
}


def fig_cdf(loc):
    s = loc["scenarios"]["surge"]["summary"]
    keys = ["ours", "centroid", "proximity", "fingerprint", "graph_pf", "trilat_kf_cal"]
    marks = ["o", "s", "^", "D", "v", "P"]
    fig, ax = plt.subplots(figsize=(ONE_COL, 2.4))
    for i, k in enumerate(keys):
        q = s[k]["cdf"]
        p = [j / (len(q) - 1) for j in range(len(q))]
        ax.plot(q, p, color=C[i], marker=marks[i], markevery=12, markersize=3.5, label=SHORT[k], zorder=3 if k == "ours" else 2)
    if "oracle" in s:
        q = s["oracle"]["cdf"]
        ax.plot(q, [j / (len(q) - 1) for j in range(len(q))], color=GRAY, linestyle="--", linewidth=1.2, label="Oracle (bound)")
    ax.set_xlim(0, 15)
    ax.set_ylim(0, 1)
    ax.set_xlabel("Localization error (m)")
    ax.set_ylabel("CDF")
    ax.legend(loc="lower right", frameon=False)
    ax.set_title("Surge scenario, simulated station (seeds 101-103)", color=TEXT2)
    save(fig, "fig_cdf_surge")


def fig_scenarios(loc):
    keys = ["ours", "centroid", "proximity", "fingerprint", "graph_pf", "trilat_kf_cal"]
    scen = [("offpeak", "Off-peak"), ("peak", "Peak"), ("surge", "Surge")]
    hatches = ["", "////", "\\\\\\\\", "xxx", "...", "---"]
    fig, ax = plt.subplots(figsize=(ONE_COL * 2, 2.2))
    w = 0.13
    for i, k in enumerate(keys):
        xs, ys, lo, hi = [], [], [], []
        for j, (sk, _) in enumerate(scen):
            r = loc["scenarios"][sk]["summary"][k]
            xs.append(j + (i - (len(keys) - 1) / 2) * (w + 0.01))
            ys.append(r["meanError"])
            lo.append(r["meanError"] - r["ci"][0])
            hi.append(r["ci"][1] - r["meanError"])
        ax.bar(xs, ys, width=w, color=C[i], hatch=hatches[i], edgecolor="white", linewidth=0.6, label=SHORT[k], yerr=[lo, hi],
               error_kw={"elinewidth": 0.7, "capsize": 1.5, "ecolor": TEXT2})
    ax.set_xticks(range(len(scen)))
    ax.set_xticklabels([s[1] for s in scen])
    ax.set_ylabel("Mean error (m), 95% CI")
    ax.grid(axis="x", visible=False)
    ax.legend(ncol=3, frameon=False, loc="upper left")
    save(fig, "fig_error_by_scenario")


def fig_ablation(loc):
    s = loc["scenarios"]["surge"]["summary"]
    rows = [
        ("abl_no_beta", "- phone offset (hand-off)"),
        ("alt_fit_n", "alt.: fitted path-loss exp."),
        ("alt_alpha_mean", "alt.: crowd as mean corr."),
        ("abl_no_calib", "- all kiosk calibration"),
        ("abl_no_graph", "- graph constraint"),
        ("abl_no_route", "- route prior"),
        ("abl_no_live", "- live crowd estimate"),
        ("abl_no_anchor", "- anchored start"),
    ]
    rows = [(k, l) for k, l in rows if k in s]
    base = s["ours"]["meanError"]
    fig, ax = plt.subplots(figsize=(ONE_COL, 2.3))
    ys = list(range(len(rows)))[::-1]
    vals = [s[k]["meanError"] - base for k, _ in rows]
    ax.barh(ys, vals, color=C[0], height=0.55)
    for y, v, (k, _) in zip(ys, vals, rows):
        p = s[k].get("pVsOurs")
        tag = f"+{v:.2f} m" + ("" if p is None else (" (p<0.001)" if p < 0.001 else f" (p={p:.3f})"))
        ax.annotate(tag, (max(v, 0), y), xytext=(4, 0), textcoords="offset points", va="center", fontsize=6.5, color=TEXT)
    ax.set_yticks(ys)
    ax.set_yticklabels([l for _, l in rows])
    ax.set_xscale("symlog", linthresh=0.5)
    ax.set_xlim(0, max(vals) * 6)
    ax.set_xticks([0, 0.1, 0.5, 1, 5])
    ax.set_xticklabels(["0", "0.1", "0.5", "1", "5"])
    ax.set_xlabel("Increase in mean error vs Ours (m), surge")
    ax.grid(axis="y", visible=False)
    save(fig, "fig_ablation")


def fig_handoff(h):
    sens = h["sensitivity"]
    offs = sorted(sens.keys(), key=float)
    x = [float(o) for o in offs]
    fig, ax = plt.subplots(figsize=(ONE_COL, 2.2))
    ax.plot(x, [mean(sens[o]["with"]) for o in offs], color=C[0], marker="o", markersize=4, label="With hand-off offset (Ours)")
    ax.plot(x, [mean(sens[o]["without"]) for o in offs], color=C[1], marker="s", markersize=4, label="Without hand-off offset")
    ax.set_xlabel("Phone receiver offset (dB)")
    ax.set_ylabel("Mean error (m)")
    ax.legend(frameon=False)
    save(fig, "fig_handoff_offset")


def fig_crowd(cal):
    ser = cal["crowd"]["surge"]["series"]
    t = [p["t"] / 60 for p in ser]
    fig, ax = plt.subplots(figsize=(ONE_COL, 2.1))
    ax.plot(t, [p["trueDensity"] for p in ser], color=GRAY, linestyle="--", label="True (simulated)")
    ax.plot(t, [p["estimated"] for p in ser], color=C[0], label="Estimated from 6 kiosks")
    ax.set_xlabel("Time (min)")
    ax.set_ylabel("Mean density (persons/m²)")
    ax.set_ylim(0, 4.2)
    ax.legend(frameon=False, loc="upper center", ncol=2)
    save(fig, "fig_crowd_timeseries")


def fig_routing(rt):
    n = rt["normal"]
    labels = ["Shortest", "Ours", "Oracle\nsnapshot"]
    keys = ["shortest", "estimated", "oracle"]
    colors = [GRAY, C[0], C[1]]
    fig, axs = plt.subplots(1, 2, figsize=(ONE_COL, 2.0))
    axs[0].bar(range(3), [n["mean"][k] for k in keys], color=colors, width=0.6)
    axs[0].set_ylabel("Mean travel time (s)")
    axs[1].bar(range(3), [100 * n["deadline"][k] for k in keys], color=colors, width=0.6)
    axs[1].set_ylabel("Trains caught (%)")
    for ax, fmt, vals in ((axs[0], "{:.0f}", [n["mean"][k] for k in keys]), (axs[1], "{:.1f}", [100 * n["deadline"][k] for k in keys])):
        ax.set_xticks(range(3))
        ax.set_xticklabels(labels, fontsize=6)
        ax.grid(axis="x", visible=False)
        for i, v in enumerate(vals):
            ax.text(i, v, fmt.format(v), ha="center", va="bottom", fontsize=6.5, color=TEXT)
    axs[0].set_ylim(0, max(n["mean"].values()) * 1.15)
    axs[1].set_ylim(0, 100)
    fig.tight_layout()
    save(fig, "fig_routing")


def fig_placement(pl):
    fig, ax = plt.subplots(figsize=(ONE_COL, 2.1))
    for i, (mode, label, mk) in enumerate((("decision", "Decision-point placement", "o"), ("grid", "Uniform grid", "s"))):
        rows = sorted([r for r in pl["rows"] if r["mode"] == mode], key=lambda r: r["beacons"])
        ax.plot([r["beacons"] for r in rows], [r["ours"] for r in rows], color=C[i], marker=mk, markersize=4, label=label)
        for r in rows:
            ax.annotate(f"{r['spacing']} m", (r["beacons"], r["ours"]), textcoords="offset points", xytext=(3, 4), fontsize=6, color=TEXT2)
    ax.set_xlabel("Number of beacons")
    ax.set_ylabel("Mean error, Ours (m)")
    ax.legend(frameon=False)
    save(fig, "fig_placement")


def fig_station():
    with open(os.path.join(ROOT, "data", "station_demo.geojson")) as f:
        gj = json.load(f)
    lat0 = 16.654
    kx = 111320 * math.cos(math.radians(lat0))
    ky = 110540

    def xy(c):
        return ((c[0] - 74.264) * kx, (c[1] - lat0) * ky)

    fig, ax = plt.subplots(figsize=(ONE_COL * 2, 2.9))
    vertical = {"staircase", "lift", "escalator", "ramp"}
    seen = set()
    for ft in gj["features"]:
        p, g = ft["properties"], ft["geometry"]
        if g["type"] == "LineString":
            pts = [xy(c) for c in g["coordinates"]]
            xs, ys = zip(*pts)
            if p.get("pathType") in vertical:
                lab = "Stairs / lift" if "v" not in seen else None
                seen.add("v")
                ax.plot(xs, ys, color=C[3], linewidth=2.4, label=lab, zorder=3)
            elif p.get("level", 0) >= 1:
                lab = "Foot-over-bridge (level 1)" if "b" not in seen else None
                seen.add("b")
                ax.plot(xs, ys, color=C[1], linewidth=1.6, linestyle="--", label=lab, zorder=2)
            else:
                lab = "Walkway (level 0)" if "w" not in seen else None
                seen.add("w")
                ax.plot(xs, ys, color="#9aa3ad", linewidth=1.6, label=lab, zorder=1)
    bx = [xy(f["geometry"]["coordinates"]) for f in gj["features"] if f["properties"].get("facilityType") == "ble_beacon"]
    ax.scatter([p[0] for p in bx], [p[1] for p in bx], s=9, color=C[0], label=f"BLE beacon ({len(bx)})", zorder=4)
    ks = [f for f in gj["features"] if f["properties"].get("facilityType") == "kiosk"]
    ax.scatter([xy(f["geometry"]["coordinates"])[0] for f in ks], [xy(f["geometry"]["coordinates"])[1] for f in ks],
               s=46, marker="s", color=C[7], edgecolor="white", linewidth=0.8, label=f"Kiosk ({len(ks)})", zorder=5)
    for f in ks:
        x, y = xy(f["geometry"]["coordinates"])
        ax.annotate(f["properties"].get("kioskId", ""), (x, y), xytext=(4, 4), textcoords="offset points", fontsize=6.5, color=TEXT)
    ax.set_aspect("equal")
    ax.set_xlabel("x (m)")
    ax.set_ylabel("y (m)")
    ax.legend(ncol=3, frameon=False, loc="upper center", bbox_to_anchor=(0.5, 1.22))
    save(fig, "fig_station")


if __name__ == "__main__":
    loc = load("localization")
    fig_station()
    fig_cdf(loc)
    fig_scenarios(loc)
    fig_ablation(loc)
    fig_handoff(load("handoff"))
    fig_crowd(load("calibration"))
    fig_routing(load("routing"))
    fig_placement(load("placement"))
