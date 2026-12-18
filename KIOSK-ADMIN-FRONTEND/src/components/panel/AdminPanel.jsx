import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMemo } from "react";
import { buildNavGraph, connectedComponents, placementReport } from "nav-engine";

/** Run the nav-engine graph builder on the current drawing: the same code the kiosk and phone use. */
function analyse(featureGroup) {
  if (!featureGroup.current) return null;
  const geojson = featureGroup.current.toGeoJSON();
  if (!geojson.features.length) return null;
  try {
    const g = buildNavGraph(geojson);
    const comps = connectedComponents(g);
    const placement = placementReport(g);
    const suggestions = placement.suggestions.map((s) => {
      const [lng, lat] = g.frame.toLngLat(s.x, s.y);
      return { lat, lng, level: s.level, reason: s.reason };
    });
    return { g, components: comps.length, placement, suggestions };
  } catch (e) {
    return { error: String(e?.message || e) };
  }
}

const AdminPanel = ({ featureGroup, onClearAll, onSave, onExport, onLoadDemo, onShowSuggestions, updateTrigger, onStationChange, loading }) => {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const report = useMemo(() => analyse(featureGroup), [featureGroup, updateTrigger]);
  const getStats = () => {
    const stats = {
      total: 0,
      byType: {}
    };

    if (featureGroup.current) {
      featureGroup.current.eachLayer((layer) => {
        stats.total++;
        const type = layer.feature?.properties?.facilityType;
        if (type) {
          stats.byType[type] = (stats.byType[type] || 0) + 1;
        }
      });
    }

    return stats;
  };

  const stats = getStats();

  return (
    <Card className="w-72 m-4 h-[calc(100vh-2rem)] overflow-y-auto">
      <CardHeader>
        <CardTitle>Admin Panel</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Add Station Selector */}
        <div>
          <h3 className="font-medium mb-2">Select Station</h3>
          <Select onValueChange={onStationChange} defaultValue="kolhapur">
            <SelectTrigger>
              <SelectValue placeholder="Select station" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="kolhapur">KITCOEK</SelectItem>
              <SelectItem value="chennai">Chennai Central</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <h3 className="font-medium mb-2">Map Statistics</h3>
          <div>
            <p>Total Facilities: {stats.total}</p>
            {Object.entries(stats.byType).map(([type, count]) => (
              <p key={type}>
                {type}: {count}
              </p>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-medium mb-2">Actions</h3>
          <div className="space-y-2">
           {
            loading ? (
              <Button
              variant="outline"
              className="w-full justify-start"
              onClick={onSave}
              disabled
            >
             Sending...
            </Button>
            ) :  (
              <Button
              variant="outline"
              className="w-full justify-start"
              onClick={onSave}
            >
              Save to Server
            </Button>
            )
           }
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={onExport}
            >
              Export Data
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={onLoadDemo}
            >
              Load Demo Station
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start text-red-600"
              onClick={onClearAll}
            >
              Clear All
            </Button>
          </div>
        </div>

        <div>
          <h3 className="font-medium mb-2">Navigation Check</h3>
          {!report && <div className="p-2 text-sm bg-gray-50 text-gray-600 rounded-md">Draw walkways, facilities, kiosks and beacons.</div>}
          {report?.error && <div className="p-2 text-sm bg-red-50 text-red-700 rounded-md">{report.error}</div>}
          {report?.g && (
            <div className="space-y-2 text-sm">
              <div className={`p-2 rounded-md ${report.components === 1 && !report.g.warnings.length ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-800"}`}>
                {report.components === 1 ? "✓ All walkways connected" : `⚠ ${report.components} separate walkway networks: some places cannot be reached`}
              </div>
              <p>
                Walkway graph: {report.g.nodes.length} nodes, {report.g.edges.length} edges<br />
                Kiosks: {report.g.kiosks.length} · Beacons: {report.g.beacons.length}<br />
                Beacon coverage (within 10 m): {(report.placement.coverage * 100).toFixed(0)}%<br />
                Junctions/landings without a beacon: {report.placement.uncoveredDecisionPoints.length}
              </p>
              {report.g.kiosks.length > 0 &&
                [...new Set(report.g.nodes.map((n) => n.level).filter(Number.isInteger))]
                  .filter((lv) => !report.g.kiosks.some((k) => k.level === lv))
                  .map((lv) => (
                    <p key={lv} className="text-amber-800">⚠ No kiosk on level {lv}: crowd sensing cannot see it.</p>
                  ))}
              {report.g.warnings.slice(0, 6).map((w, i) => (
                <p key={i} className="text-amber-800">⚠ {w}</p>
              ))}
              {report.suggestions.length > 0 && (
                <Button variant="outline" className="w-full justify-start" onClick={() => onShowSuggestions(report.suggestions)}>
                  Show {report.suggestions.length} suggested beacon spots
                </Button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default AdminPanel;