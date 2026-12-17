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
import { useEffect, useState } from "react";

const facilityTypes = [
  { value: "platform", label: "Platform" },
  { value: "ticket_counter", label: "Ticket Counter" },
  { value: "restroom", label: "Restroom" },

  { value: "food_court", label: "Food Court" },
  {value: "cloakroom", label: "Cloakroom"},
  {value: "parking", label: "Parking"},
  { value: "entrance", label: "Entrance" },
  { value: "exit", label: "Exit" },
  { value: "staircase", label: "Staircase" },
  { value: "elevator", label: "Elevator" },

  { value: "information_desk", label: "Information Desk" },
  { value: "waiting_area", label: "Waiting Area" },
  { value: "shop", label: "Shop" },
];

const FeatureDialog = ({ open, onOpenChange, onSave, initialData, isEdit }) => {
  const [formData, setFormData] = useState({
    name: "",
    facilityType: "",
    description: "",
  });

  useEffect(() => {
    if (initialData && isEdit) {
      setFormData({
        name: initialData.name || "",
        facilityType: initialData.facilityType || "",
        description: initialData.description || "",
      });
    } else {
      setFormData({
        name: "",
        facilityType: "",
        description: "",
      });
    }
  }, [initialData, isEdit]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="fixed top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] z-[1000] bg-background">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit' : 'Add'} Facility Details</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Platform 1, Main Entrance"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="facilityType">Facility Type</Label>
              <Select
                value={formData.facilityType}
                onValueChange={(value) => setFormData(prev => ({ ...prev, facilityType: value }))}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select facility type" />
                </SelectTrigger>
                <SelectContent className="z-[1001]">
                  {facilityTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Additional details about this facility"
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit">{isEdit ? 'Update' : 'Save'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default FeatureDialog;