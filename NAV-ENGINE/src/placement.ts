/**
 * Beacon placement advice for the admin panel: every decision point of the walkway graph
 * (junction, stair/lift landing, kiosk, facility entrance) should have a beacon nearby, and no
 * stretch of walkway should be farther than `spacing` metres from one. Returns suggested positions
 * for the gaps, so stations can be equipped with the fewest beacons that still support turn-by-turn
 * guidance (evaluated against a uniform grid in experiments/placement.ts).
 */
import type { NavGraph } from "./graph";

export interface PlacementReport {
  /** Decision points with no beacon within `radius` metres (same level). */
  uncoveredDecisionPoints: { x: number; y: number; level: number; reason: string }[];
  /** Suggested new beacon positions (local metres). */
  suggestions: { x: number; y: number; level: number; reason: string }[];
  /** Share of walkway length within `spacing / 2` of a beacon of the same level. */
  coverage: number;
}

export function placementReport(g: NavGraph, spacing = 20, radius = 8): PlacementReport {
  const sameLevelBeacons = (level: number) => g.beacons.filter((b) => b.level === level);
  const near = (x: number, y: number, level: number, r: number) => sameLevelBeacons(level).some((b) => Math.hypot(b.x - x, b.y - y) <= r);
  const decision: { x: number; y: number; level: number; reason: string }[] = [];
  g.nodes.forEach((n, id) => {
    if (!Number.isInteger(n.level)) return;
    const adj = g.adj[id];
    const flat = adj.filter((a) => !g.edges[a.edge].vertical && g.edges[a.edge].pathType !== "connector");
    if (adj.some((a) => g.edges[a.edge].vertical)) decision.push({ x: n.x, y: n.y, level: n.level, reason: "stair/lift landing" });
    else if (flat.length >= 3) decision.push({ x: n.x, y: n.y, level: n.level, reason: "junction" });
  });
  for (const k of g.kiosks) decision.push({ x: k.x, y: k.y, level: k.level, reason: `kiosk ${k.name}` });
  const uncovered = decision.filter((d) => !near(d.x, d.y, d.level, radius));

  // walk every flat edge in 1 m steps; place a suggestion where the gap to any beacon exceeds spacing/2
  const suggestions = uncovered.map((u) => ({ ...u }));
  let total = 0;
  let covered = 0;
  for (const e of g.edges) {
    if (e.vertical || e.pathType === "connector") continue;
    const A = g.nodes[e.a];
    const B = g.nodes[e.b];
    const steps = Math.max(1, Math.round(e.length));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = A.x + u * (B.x - A.x);
      const y = A.y + u * (B.y - A.y);
      total++;
      const ok = near(x, y, A.level, spacing / 2) || suggestions.some((s) => s.level === A.level && Math.hypot(s.x - x, s.y - y) <= spacing / 2);
      if (near(x, y, A.level, spacing / 2)) covered++;
      if (!ok) suggestions.push({ x, y, level: A.level, reason: "coverage gap" });
    }
  }
  return { uncoveredDecisionPoints: uncovered, suggestions, coverage: total ? covered / total : 0 };
}
