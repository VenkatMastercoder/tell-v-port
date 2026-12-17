import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const facilityTypes = [
  { value: "platform", label: "Platform", icon: "🚂" },
  { value: "ticket_counter", label: "Ticket Counter", icon: "🎫" },
  { value: "restroom", label: "Restroom", icon: "🚻" },
  { value: "waiting_area", label: "Waiting Area", icon: "👥" },
  { value: "food_court", label: "Food Court", icon: "🍴" },
  { value: "entrance", label: "Entrance", icon: "🚪" },
  { value: "exit", label: "Exit", icon: "🚪" },
  { value: "staircase", label: "Staircase", icon: "🪜" },
  { value: "elevator", label: "Elevator", icon: "⬆️" },
  { value: "shop", label: "Shop", icon: "🏪" },
  { value: "information_desk", label: "Information Desk", icon: "ℹ️" },
  {value: "cloakroom", label: "Cloakroom", icon: "🧥"},
  {value: "parking", label: "Parking", icon: "🚗"}
  
];

const Legend = () => {
  const [isCollapsed, setIsCollapsed] = useState(true);

  return (
    <Card className="absolute left-4 bottom-4 w-64 bg-white shadow-lg">
      <CardHeader className="p-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Legend</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsCollapsed(!isCollapsed)}
          >
            {isCollapsed ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>
      </CardHeader>
      {!isCollapsed && (
        <CardContent className="max-h-[calc(100vh-400px)] overflow-y-auto">
          <div className="grid gap-2">
            {facilityTypes.map((type) => (
              <div
                key={type.value}
                className="flex items-center gap-2 p-1.5 rounded hover:bg-gray-50"
              >
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white border-2 border-gray-200">
                  <span className="text-xl">{type.icon}</span>
                </div>
                <span className="text-sm font-medium">{type.label}</span>
              </div>
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  );
};

export default Legend;