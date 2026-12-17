import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState, useEffect } from "react";

// Define the available path types for the railway station
const pathTypes = [
  { value: "main_walkway", label: "Main Walkway" },
  { value: "platform_access", label: "Platform Access" },
  { value: "service_path", label: "Service Path" },
  { value: "emergency_route", label: "Emergency Route" },
  { value: "foot_over_bridge", label: "Foot Over Bridge" },
  { value: "subway" , label: "Subway" },
  { value: "accessible_route", label: "Accessible Route" }
];

const PathDialog = ({ open, onOpenChange, onSave, initialData, isEdit }) => {
  // State to manage form data with default values
  const [formData, setFormData] = useState({
    pathType: "",
    startPoint: "",
    endPoint: "",
    isAccessible: false,
    description: ""
  });

  // Update form when editing existing path
  useEffect(() => {
    if (initialData && isEdit) {
      setFormData({
        pathType: initialData.pathType || "",
        startPoint: initialData.startPoint || "",
        endPoint: initialData.endPoint || "",
        isAccessible: initialData.isAccessible || false,
        description: initialData.description || ""
      });
    } else {
      // Reset form for new paths
      setFormData({
        pathType: "",
        startPoint: "",
        endPoint: "",
        isAccessible: false,
        description: ""
      });
    }
  }, [initialData, isEdit]);

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="fixed top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] z-[1000] bg-background">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit' : 'Add'} Path Details</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            {/* Path Type Selection */}
            <div className="grid gap-2">
              <Label htmlFor="pathType">Path Type</Label>
              <Select
                value={formData.pathType}
                onValueChange={(value) => setFormData(prev => ({ ...prev, pathType: value }))}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select path type" />
                </SelectTrigger>
                <SelectContent className="z-[1001]">
                  {pathTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Start Point Input */}
            <div className="grid gap-2">
              <Label htmlFor="startPoint">Start Point</Label>
              <Input
                id="startPoint"
                value={formData.startPoint}
                onChange={(e) => setFormData(prev => ({ ...prev, startPoint: e.target.value }))}
                placeholder="e.g., Main Entrance, Platform 1"
                required
              />
            </div>

            {/* End Point Input */}
            <div className="grid gap-2">
              <Label htmlFor="endPoint">End Point</Label>
              <Input
                id="endPoint"
                value={formData.endPoint}
                onChange={(e) => setFormData(prev => ({ ...prev, endPoint: e.target.value }))}
                placeholder="e.g., Platform 2, Ticket Counter"
                required
              />
            </div>

            {/* Description Input */}
            <div className="grid gap-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Input
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Additional details about this path"
              />
            </div>

            {/* Accessibility Toggle */}
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="isAccessible"
                checked={formData.isAccessible}
                onChange={(e) => setFormData(prev => ({ ...prev, isAccessible: e.target.checked }))}
                className="h-4 w-4 rounded border-gray-300"
              />
              <Label htmlFor="isAccessible" className="text-sm font-medium">
                Wheelchair Accessible Route
              </Label>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {isEdit ? 'Update' : 'Save'} Path
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default PathDialog;