"""Builds docs/TellVPort_Project_and_Paper_Report.pdf.

    python3 -m venv .venv-docs && .venv-docs/bin/pip install reportlab matplotlib
    .venv-docs/bin/python docs/report/build_report.py

Numbers are read from NAV-ENGINE/results/*.json (test seeds 101-103); figures from NAV-ENGINE/figures/
(run `npm run figures` in NAV-ENGINE first). Rerun this script after rerunning experiments.
"""
import json
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (Image, KeepTogether, PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table,
                                TableStyle)

ROOT = Path(__file__).resolve().parents[2]
RES = ROOT / "NAV-ENGINE" / "results"
FIG = ROOT / "NAV-ENGINE" / "figures"
OUT = ROOT / "docs" / "TellVPort_Project_and_Paper_Report.pdf"

INK = colors.HexColor("#1f2933")
MUTED = colors.HexColor("#52606d")
ACCENT = colors.HexColor("#1d4ed8")
RULE = colors.HexColor("#cbd2d9")
HEAD_BG = colors.HexColor("#e8eefc")
HIGHLIGHT = colors.HexColor("#fff7d6")
TODO_BG = colors.HexColor("#fdecec")

ss = getSampleStyleSheet()
H1 = ParagraphStyle("H1", parent=ss["Title"], fontName="Helvetica-Bold", fontSize=17, leading=21,
                    textColor=INK, alignment=TA_LEFT, spaceAfter=2)
SUB = ParagraphStyle("SUB", parent=ss["Normal"], fontSize=9.5, leading=13, textColor=MUTED, spaceAfter=8)
H2 = ParagraphStyle("H2", parent=ss["Heading2"], fontName="Helvetica-Bold", fontSize=12, leading=15,
                    textColor=ACCENT, spaceBefore=9, spaceAfter=4)
H3 = ParagraphStyle("H3", parent=H2, fontSize=10, leading=13, textColor=INK, spaceBefore=6, spaceAfter=2)
BODY = ParagraphStyle("BODY", parent=ss["Normal"], fontSize=9.2, leading=12.6, textColor=INK, spaceAfter=4)
BUL = ParagraphStyle("BUL", parent=BODY, leftIndent=10, bulletIndent=1, spaceAfter=2)
CELL = ParagraphStyle("CELL", parent=BODY, fontSize=8.2, leading=10.4, spaceAfter=0)
CELLB = ParagraphStyle("CELLB", parent=CELL, fontName="Helvetica-Bold")
NOTE = ParagraphStyle("NOTE", parent=BODY, fontSize=8, leading=10.5, textColor=MUTED)


def p(text, style=BODY):
    return Paragraph(text, style)


def bullets(items):
    return [Paragraph(t, BUL, bulletText="\u2022") for t in items]


def table(rows, widths, highlight_rows=(), todo_rows=(), header=True):
    data = [[Paragraph(str(c), CELLB if (header and i == 0) else CELL) for c in r] for i, r in enumerate(rows)]
    t = Table(data, colWidths=[w * mm for w in widths], repeatRows=1 if header else 0)
    style = [
        ("GRID", (0, 0), (-1, -1), 0.4, RULE),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 2.5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 2.5),
        ("LEFTPADDING", (0, 0), (-1, -1), 4),
        ("RIGHTPADDING", (0, 0), (-1, -1), 4),
    ]
    if header:
        style.append(("BACKGROUND", (0, 0), (-1, 0), HEAD_BG))
    for r in highlight_rows:
        style.append(("BACKGROUND", (0, r), (-1, r), HIGHLIGHT))
    for r in todo_rows:
        style.append(("BACKGROUND", (0, r), (-1, r), TODO_BG))
    t.setStyle(TableStyle(style))
    return t


def figure(name, width_mm, caption):
    path = FIG / f"{name}.png"
    if not path.exists():
        return [p(f"<i>[figure {name} missing: run npm run figures in NAV-ENGINE]</i>", NOTE)]
    img = Image(str(path))
    ratio = img.imageHeight / img.imageWidth
    img.drawWidth = width_mm * mm
    img.drawHeight = width_mm * mm * ratio
    return [KeepTogether([img, p(caption, NOTE)])]


def footer(canvas, doc):
    canvas.saveState()
    canvas.setFont("Helvetica", 7.5)
    canvas.setFillColor(MUTED)
    canvas.drawString(18 * mm, 10 * mm, "Tell-V-Port: BLE beacons + digital kiosks for railway station navigation. Project and paper report.")
    canvas.drawRightString(192 * mm, 10 * mm, f"page {doc.page}")
    canvas.restoreState()


def load(name):
    with open(RES / f"{name}.json") as f:
        return json.load(f)


loc = load("localization")
cal = load("calibration")
hand = load("handoff")
rt = load("routing")
pl = load("placement")
lat = load("latency")
S = {k: loc["scenarios"][k]["summary"] for k in ("offpeak", "peak", "surge")}


def m(k, sc):
    r = S[sc][k]
    return f"{r['meanError']:.2f} [{r['ci'][0]:.1f}, {r['ci'][1]:.1f}]"


def pct(x):
    return f"{100 * x:.1f}%"


def mean(v):
    return sum(v) / len(v)


story = []

# ---------------------------------------------------------------- title
story += [
    p("Tell-V-Port: Project and Paper Report", H1),
    p("Leveraging Bluetooth Low Energy (BLE) Beacons and Digital Kiosks for Real-Time Indoor Passenger Navigation "
      f"in Railway Stations. Results from NAV-ENGINE/results (run {loc['runDate']}, {loc['machine']}). "
      "All results are simulation results unless marked otherwise.", SUB),
]

# ---------------------------------------------------------------- 1
story += [p("1. Summary", H2)]
story += bullets([
    "<b>Before:</b> the project had a kiosk web app, an admin map editor, a backend and a mobile app, but no BLE code. "
    "\"Navigation\" matched a destination name to a hand-drawn polyline starting at a hard-coded kiosk coordinate; "
    "no position, no graph, no levels, no accessibility, no crowd. Nothing in it was publishable as research.",
    "<b>Novelty added:</b> the station's information kiosks become <b>BLE reference receivers</b>. They (i) calibrate "
    "beacons at commissioning, (ii) measure crowd attenuation on kiosk-beacon links and turn it into a "
    "<b>crowd-density map</b> by radio tomography, and (iii) start phone navigation through a <b>QR hand-off</b> that "
    "estimates the phone's RSSI offset and fixes the start position. Phones track on the multi-level walkway graph with a "
    "route prior; routing is crowd-, step-free- and deadline-aware.",
    f"<b>Headline (simulation):</b> mean error {S['offpeak']['ours']['meanError']:.2f} / {S['peak']['ours']['meanError']:.2f} / "
    f"{S['surge']['ours']['meanError']:.2f} m (off-peak / peak / surge) vs best baseline "
    f"{S['offpeak']['centroid']['meanError']:.2f} / {S['peak']['centroid']['meanError']:.2f} / {S['surge']['centroid']['meanError']:.2f} m; "
    f"correct next instruction {pct(S['surge']['ours']['instrAcc'])} in surge (baselines at most {pct(max(S['surge'][k]['instrAcc'] for k in ('proximity','centroid','fingerprint','graph_pf','trilat_kf_cal')))}); "
    f"trains caught {pct(rt['normal']['deadline']['estimated'])} vs {pct(rt['normal']['deadline']['shortest'])} with shortest-path routing.",
    "<b>Honest framing:</b> the hand-off phone offset is the largest gain; kiosk calibration is a small, significant gain "
    "for localization; the crowd map's value is in routing. Not yet validated on real hardware.",
])

# ---------------------------------------------------------------- 2
story += [p("2. What was implemented", H2)]
story += [table([
    ["Component", "What it does now", "Where"],
    ["nav-engine (new)", "GeoJSON to multi-level walkway graph; crowd/step-free/deadline routing + instructions; radio model; "
     "kiosk commissioning; live calibration + crowd tomography; particle filter on the graph; baselines; placement advice; "
     "phone NavigationSession; simulator; experiments; 17 unit tests", "NAV-ENGINE/src, experiments, tests"],
    ["Backend", "/v1/app/nav: graph, demo-map, route (crowd-aware when kiosks report), kiosk observations, commissioning, "
     "calibration, crowd; demo-station fallback; env-based config", "KIOSK-BACKEND/src/api/v1/*/Nav*"],
    ["Kiosk app", "Routes from this kiosk via the graph (backend, local fallback), level-styled route, instructions, ETA, "
     "step-free toggle, hand-off QR, ?kiosk= / env config, demo map fallback", "KIOSK-FRONTEND/src/Component/Map/Map.jsx"],
    ["Admin panel", "Beacon/kiosk/level fields, stairs/lift/escalator/ramp paths with levels, Navigation Check (connectivity, "
     "coverage, warnings, per-level kiosk), suggested beacon spots, Load Demo Station", "KIOSK-ADMIN-FRONTEND/src/components"],
    ["Mobile app", "BLE scanner (iBeacon / Eddystone-UID / name), WebView running nav-engine, hand-off deep link "
     "tellvport://navigate, live instructions, re-routing, calibration refresh, simulated-walk mode. <b>Not yet run on a phone.</b>",
     "Tell-V-Port/package/app/ble, screens/IndoorNavigation"],
    ["Kiosk agent", "Posts kiosk BLE windows from an ESP32 on serial, or simulates all kiosks for demos", "NAV-ENGINE/tools/kiosk-agent.ts"],
    ["Field pipeline", "Scores real recordings (CSV) against checkpoints; sample generator", "NAV-ENGINE/experiments/field_eval.ts"],
], [28, 112, 40])]
story += [p("Verified: engine tests pass; backend, kiosk app and admin panel build; backend endpoints and the kiosk agent were "
            "exercised end to end (commissioning, live surge, crowd map, crowd-aware ETA); the phone WebView script was run in "
            "Node with a simulated walk. The React Native screen itself has not been built on a device.", NOTE)]

# ---------------------------------------------------------------- 3
story += [p("3. Method in brief", H2)]
story += bullets([
    "<b>Model:</b> r = P<sub>b</sub> + &delta;<sub>b</sub> + &beta; &minus; 10 n log<sub>10</sub> d &minus; L<sub>f</sub>|&Delta;level|, n = 2, L<sub>f</sub> = 12 dB.",
    "<b>Commissioning:</b> joint ridge least squares of beacon offsets &delta;<sub>b</sub> and kiosk gains from empty-station kiosk-beacon RSSI (links &le; 50 m); baselines for all pairs.",
    "<b>Crowd tomography:</b> excess loss y = baseline &minus; RSSI = &kappa; &Sigma; W<sub>c</sub>&rho;<sub>c</sub> over 10 m walkway cells; non-negative, smoothed least squares; lost links as one-sided bounds. "
    "Per-beacon attenuation rate &alpha;<sub>b</sub> widens the phone's likelihood on crowded links.",
    "<b>Hand-off:</b> &beta; = median residual of the first ~5 s of scans at the kiosk; filter starts at the kiosk.",
    "<b>Tracking:</b> 600 particles on graph edges, OU speed, route prior 0.8 at junctions, tempered Student-t likelihood, negative information, 2% re-injection.",
    "<b>Routing:</b> Weidmann speed-density, stairs at half speed, lift waiting grows with crowd, step-free mode, departure check.",
])

# ---------------------------------------------------------------- 4 results
story += [PageBreak(), p("4. Results (simulation, test seeds 101-103)", H2)]
keys = [("proximity", "Proximity"), ("centroid", "Weighted centroid"), ("trilat", "Trilateration"), ("trilat_kf", "Trilateration + KF"),
        ("fingerprint", "Fingerprinting kNN"), ("free_pf", "Free-space PF"), ("graph_pf", "Graph PF (static)"),
        ("trilat_kf_cal", "Trilat. + KF + kiosk cal."), ("ours", "<b>Ours</b>")]
rows = [["Method", "Off-peak", "Peak", "Surge", "Next instr. (surge)", "False off-route (surge)"]]
for k, lab in keys:
    rows.append([lab, m(k, "offpeak"), m(k, "peak"), m(k, "surge"), pct(S["surge"][k]["instrAcc"]), pct(S["surge"][k]["falseOffRoute"])])
story += [p("Table I/II. Mean localization error, m [95% CI], and guidance quality", H3), table(rows, [42, 30, 30, 30, 24, 24], highlight_rows=(len(rows) - 1,))]
story += [p(f"{loc['perSeed'] * len(loc['seeds'])} journeys per scenario; all baselines differ from Ours with p &lt; 0.001 except "
            f"fingerprinting off-peak (p = {S['offpeak']['fingerprint']['pVsOurs']:.3f}). Baselines use the static model without device "
            "offset correction, as deployed BLE apps do; the calibrated trilateration row and the ablation give the like-for-like comparison.", NOTE)]
story += figure("fig_cdf_surge", 105, "Fig. 1. Error CDF, surge scenario.")

abl = [("abl_no_beta", "- phone offset from hand-off"), ("alt_fit_n", "alt.: station-fitted path-loss exponent"),
       ("alt_alpha_mean", "alt.: crowd estimate as mean correction"), ("abl_no_calib", "- all kiosk calibration"),
       ("abl_no_graph", "- graph constraint"), ("abl_no_route", "- route prior"), ("abl_no_live", "- live crowd estimate"),
       ("abl_no_anchor", "- anchored start")]
rows = [["Variant (surge)", "Mean (m)", "Delta vs Ours", "p"]]
base = S["surge"]["ours"]["meanError"]
for k, lab in abl:
    if k in S["surge"]:
        r = S["surge"][k]
        pv = r["pVsOurs"]
        rows.append([lab, f"{r['meanError']:.2f}", f"+{r['meanError'] - base:.2f}", "&lt;0.001" if pv < 0.001 else f"{pv:.3f}"])
story += [KeepTogether([p("Table III. Ablation", H3), table(rows, [80, 25, 30, 25])])]
story += [p("The hand-off offset matters most. Fitting n and subtracting the crowd estimate from the mean were both worse "
            "(chosen against on development seeds, confirmed here). The anchored start adds nothing once the offset is known.", NOTE)]

st = hand["start"]
rows = [["Start of navigation (peak)", "Mean error first 20 s", "Whole journey", "Converged within 10 s"]]
for k, lab in (("ours", "<b>Hand-off: anchor + phone offset</b>"), ("anchor_only", "Anchor only"), ("beta_only", "Phone offset only"), ("cold", "Phone only")):
    conv = st[k]["conv"]
    rows.append([lab, f"{mean(st[k]['early']):.2f} m", f"{mean(st[k]['all']):.2f} m", pct(sum(1 for c in conv if c <= 10) / len(conv))])
story += [KeepTogether([p("Table V. Kiosk hand-off", H3), table(rows, [60, 40, 35, 40], highlight_rows=(1,))])]
story += figure("fig_handoff_offset", 95, "Fig. 2. Mean error vs phone receiver offset with/without the hand-off estimate.")

cr = cal["crowd"]
rows = [["Scenario", "Spearman (all)", "MAE persons/m2", "Within 35 m of a kiosk", "Farther"]]
for sc in ("peak", "surge"):
    c = cr[sc]
    rows.append([sc, f"{c['spearman']:.2f}", f"{c['mae']:.2f}", f"{c['near']['spearman']:.2f}, {c['near']['mae']:.2f}", f"{c['far']['spearman']:.2f}, {c['far']['mae']:.2f}"])
story += [p("Table IV. Crowd estimation from six kiosks", H3), table(rows, [25, 30, 30, 45, 45])]
story += figure("fig_crowd_timeseries", 95, "Fig. 3. Mean walkway density over 20 min of surge: truth vs kiosk estimate.")

n = rt["normal"]
rows = [["Route choice (surge, %d trips)" % n["n"], "Mean (s)", "P90 (s)", "Trains caught"]]
for k, lab in (("shortest", "Shortest (static)"), ("estimated", "<b>Crowd-aware, kiosk estimate</b>"), ("oracle", "Crowd-aware, true crowd at departure")):
    rows.append([lab, f"{n['mean'][k]:.0f}", f"{n['p90'][k]:.0f}", pct(n["deadline"][k])])
story += [p("Table VI. Crowd-aware routing", H3), table(rows, [75, 25, 25, 30], highlight_rows=(2,))]
story += [p(f"Route changed in {pct(n['rerouted'])} of trips, saving {n['savedWhenRerouted']:.0f} s when it did; "
            f"step-free routes using stairs: {rt['accessible']['stairsInAccessible']}.", NOTE)]

rows = [["Placement", "Spacing", "Beacons", "Uncovered decision pts", "Ours (m)", "Centroid (m)"]]
for r in pl["rows"]:
    rows.append(["Decision-point" if r["mode"] == "decision" else "Uniform grid", f"{r['spacing']} m", r["beacons"], r["uncovered"], f"{r['ours']:.2f}", f"{r['centroid']:.2f}"])
story += [p("Table VII. Beacon placement", H3), table(rows, [35, 20, 20, 40, 25, 25])]
story += [p(f"Table VIII (computation, {lat['machine']}): graph build {lat['buildMs']:.2f} ms; route {lat['routeMs']:.3f} ms; "
            f"commissioning {lat['commissionMs']:.2f} ms; live calibration update {lat['calMs']:.2f} ms; particle filter "
            + ", ".join(f"{r['particles']} particles {r['msPerUpdate']:.2f} ms" for r in lat["pf"]) + " per 1 s update.", NOTE)]

# ---------------------------------------------------------------- 5
story += [PageBreak(), p("5. Documents for the paper", H2)]
story += [table([
    ["File", "Use"],
    ["docs/PAPER_GUIDE.md", "Paper in one paragraph, what not to claim, RQs, contributions, every table with what to write, equations, outline, checklist, references to verify, timeline"],
    ["docs/paper/tellvport_ieee.tex (+ .pdf)", "Complete IEEE conference draft with these numbers and figures; TODOs for authors, recent related work and the field pilot"],
    ["docs/PRESENTATION_GUIDE.md", "15-slide plan with figures and the questions reviewers will ask"],
    ["docs/SETUP_AND_RUN.md", "Run every component, experiments, figures and the demo"],
    ["docs/DATA_COLLECTION.md", "Field pilot protocol: equipment, mapping, commissioning, walks, file formats, evaluation"],
    ["NAV-ENGINE/results/*.md", "Source of every number"],
    ["NAV-ENGINE/figures/*.pdf|png", "Figures for paper (PDF) and slides (PNG)"],
], [60, 120])]

# ---------------------------------------------------------------- 6
story += [p("6. Limitations and what is still needed", H2)]
story += [table([
    ["Item", "Status"],
    ["Field validation (Table F-I)", "NOT RUN: needs 10-15 beacons or ESP32s, one ESP32 kiosk receiver per floor, 2 phone models (DATA_COLLECTION.md)"],
    ["Mobile app on a device", "Written and simulated in Node; needs an Android dev build and a first device test"],
    ["Real station map", "Original map in the deployed database is no longer reachable; demo station used. Export from the admin panel if a copy exists"],
    ["Related work 2022-2026", "Search IEEE Xplore and add 3-6 recent papers (PAPER_GUIDE section 8)"],
    ["Authors, affiliation, venue", "Fill in the LaTeX draft; check page limit and AI-use disclosure rules of the venue"],
], [55, 125], todo_rows=(1, 2))]
story += [Spacer(1, 4), p("Simulation caveats: synthetic station; crowd attenuation, crowd dynamics and walker behaviour are models; "
                          "no train/metal multipath; battery and iOS not evaluated.", NOTE)]

doc = SimpleDocTemplate(str(OUT), pagesize=A4, leftMargin=15 * mm, rightMargin=15 * mm, topMargin=14 * mm, bottomMargin=16 * mm,
                        title="Tell-V-Port Project and Paper Report")
doc.build(story, onFirstPage=footer, onLaterPages=footer)
print("wrote", OUT)
