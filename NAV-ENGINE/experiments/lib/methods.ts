/**
 * The compared methods. Baselines use the classical static radio model (n = 2, no calibration),
 * as deployed BLE systems do. "Ours" = graph-constrained particle filter + route prior + kiosk
 * hand-off (anchored start and phone offset) + live kiosk-referenced calibration.
 */
import type { MethodSpec } from "../../src/sim/world";

export const OURS: MethodSpec = { key: "ours", label: "**Ours** (graph PF + kiosk hand-off + kiosk calibration)", kind: "graph_pf", calib: "full", anchored: true, phoneOffset: true, routePrior: true };

export const BASELINES: MethodSpec[] = [
  { key: "proximity", label: "Proximity (strongest beacon)", kind: "proximity" },
  { key: "centroid", label: "Weighted centroid", kind: "centroid" },
  { key: "trilat", label: "Trilateration (least squares)", kind: "trilat" },
  { key: "trilat_kf", label: "Trilateration + Kalman filter", kind: "trilat_kf" },
  { key: "fingerprint", label: "Fingerprinting kNN (off-peak survey)", kind: "fingerprint" },
  { key: "free_pf", label: "Free-space particle filter", kind: "free_pf" },
  { key: "graph_pf", label: "Graph particle filter (static model)", kind: "graph_pf" },
];

/** Calibration is method-agnostic: the same kiosk corrections applied to a baseline. */
export const CALIBRATED_BASELINE: MethodSpec = { key: "trilat_kf_cal", label: "Trilateration + KF **+ kiosk calibration**", kind: "trilat_kf", calib: "full", phoneOffset: true };

export const ABLATIONS: MethodSpec[] = [
  { ...OURS, key: "abl_no_live", label: "− live crowd estimate (commissioning offsets only)", calib: "commission" },
  { ...OURS, key: "abl_no_calib", label: "− all kiosk calibration (static model)", calib: "none" },
  { ...OURS, key: "abl_no_beta", label: "− phone offset from hand-off", phoneOffset: false },
  { ...OURS, key: "abl_no_anchor", label: "− anchored start at kiosk", anchored: false },
  { ...OURS, key: "abl_no_route", label: "− route prior", routePrior: false },
  { ...OURS, key: "abl_no_graph", label: "− graph constraint (free-space PF)", kind: "free_pf" },
  // design alternatives rejected on the development seeds (results/dev_variants.md)
  { ...OURS, key: "alt_alpha_mean", label: "alt.: crowd estimate as mean correction", alphaUse: "mean" },
  { ...OURS, key: "alt_fit_n", label: "alt.: station-fitted path-loss exponent", fitN: true },
];

export const ORACLE: MethodSpec = { key: "oracle", label: "Oracle channel (upper bound, not deployable)", kind: "graph_pf", calib: "oracle", anchored: true, routePrior: true };
