/** Writes the demo station map (GeoJSON) used by the apps and the backend seed: data/station_demo.geojson */
import { writeFileSync } from "node:fs";
import path from "node:path";
import { buildNavGraph } from "../src/graph";
import { STATION_ORIGIN, makeStation } from "../src/sim/station";
import { ROOT } from "./lib/io";

const fc = makeStation();
const g = buildNavGraph(fc, { origin: STATION_ORIGIN });
writeFileSync(path.join(ROOT, "data/station_demo.geojson"), JSON.stringify(fc, null, 1));
console.log(`data/station_demo.geojson: ${fc.features.length} features -> ${g.nodes.length} nodes, ${g.edges.length} edges, ${g.facilities.length} facilities, ${g.beacons.length} beacons, ${g.kiosks.length} kiosks`);
if (g.warnings.length) console.log("warnings:", g.warnings);
