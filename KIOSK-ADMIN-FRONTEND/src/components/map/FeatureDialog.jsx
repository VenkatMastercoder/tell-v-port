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
  { value: "kiosk", label: "Information Kiosk (BLE reference receiver)" },
  { value: "ble_beacon", label: "BLE Beacon" },
];

const EMPTY = { name: "", facilityType: "", description: "", level: "0", beaconId: "", txPower: "-59", height: "3", kioskId: "" };

const FeatureDialog = ({ open, onOpenChange, onSave, initialData, isEdit }) => {
  const [formData, setFormData] = useState(EMPTY);

  useEffect(() => {
    if (initialData && isEdit) {
      setFormData({
        ...EMPTY,
        name: initialData.name || "",
        facilityType: initialData.facilityType || "",
        description: initialData.description || "",
        level: String(initialData.level ?? 0),
        beaconId: initialData.beaconId || "",
        txPower: String(initialData.txPower ?? -59),
        height: String(initialData.height ?? 3),
        kioskId: initialData.kioskId || "",
      });
    } else {
      setFormData(EMPTY);
    }
  }, [initialData, isEdit]);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Only store the fields that matter for the chosen type, with numbers as numbers (read by nav-engine).
    const out = { name: formData.name, facilityType: formData.facilityType, description: formData.description, level: Number(formData.level) || 0 };
    if (formData.facilityType === "ble_beacon") {
      out.beaconId = formData.beaconId || formData.name;
      out.txPower = Number(formData.txPower);
      out.height = Number(formData.height);
    }
    if (formData.facilityType === "kiosk") out.kioskId = formData.kioskId || formData.name;
    onSave(out);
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
              <Label htmlFor="level">Level</Label>
              <Input
                id="level"
                type="number"
                value={formData.level}
                onChange={(e) => setFormData(prev => ({ ...prev, level: e.target.value }))}
                placeholder="0 = platforms/concourse, 1 = foot-over-bridge"
              />
            </div>
            {formData.facilityType === "ble_beacon" && (
              <div className="grid grid-cols-3 gap-2">
                <div className="grid gap-2">
                  <Label htmlFor="beaconId">Beacon ID</Label>
                  <Input id="beaconId" value={formData.beaconId} placeholder="e.g., B12 or iBeacon major-minor"
                    onChange={(e) => setFormData(prev => ({ ...prev, beaconId: e.target.value }))} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="txPower">RSSI at 1 m (dBm)</Label>
                  <Input id="txPower" type="number" value={formData.txPower}
                    onChange={(e) => setFormData(prev => ({ ...prev, txPower: e.target.value }))} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="height">Mount height (m)</Label>
                  <Input id="height" type="number" step="0.1" value={formData.height}
                    onChange={(e) => setFormData(prev => ({ ...prev, height: e.target.value }))} />
                </div>
              </div>
            )}
            {formData.facilityType === "kiosk" && (
              <div className="grid gap-2">
                <Label htmlFor="kioskId">Kiosk ID</Label>
                <Input id="kioskId" value={formData.kioskId} placeholder="e.g., K1 (the kiosk screen is opened with ?kiosk=K1)"
                  onChange={(e) => setFormData(prev => ({ ...prev, kioskId: e.target.value }))} />
              </div>
            )}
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