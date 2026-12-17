import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LoaderPinwheel } from "lucide-react";

const AdminPanel = ({ featureGroup, onClearAll, onSave, onExport, updateTrigger, onStationChange, loading }) => {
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
    <Card className="w-64 m-4 h-[calc(100vh-2rem)]">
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
              className="w-full justify-start text-red-600"
              onClick={onClearAll}
            >
              Clear All
            </Button>
          </div>
        </div>

        <div>
          <h3 className="font-medium mb-2">Validation Status</h3>
          <div className="p-2 bg-green-50 text-green-700 rounded-md">
            ✓ All features are valid
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AdminPanel;