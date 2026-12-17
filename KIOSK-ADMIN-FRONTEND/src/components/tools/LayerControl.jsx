import { Button } from "@/components/ui/button";
import { Layers, Plus } from 'lucide-react';

const LayerControl = ({ floors, activeFloor, onFloorChange, onAddFloor }) => {
  return (
    <div className="space-y-4">
      {floors.map((floor) => (
        <Button
          key={floor.level}
          variant={activeFloor === floor.level ? "default" : "outline"}
          className="w-full justify-start"
          onClick={() => onFloorChange(floor.level)}
        >
          <Layers className="mr-2 h-4 w-4" />
          {floor.name}
        </Button>
      ))}

      <Button
        variant="outline"
        className="w-full justify-start"
        onClick={onAddFloor}
      >
        <Plus className="mr-2 h-4 w-4" />
        Add New Floor
      </Button>
    </div>
  );
};

export default LayerControl;