import { create } from 'zustand';

interface MapFeature {
  properties: {
    id: string;
    name: string;
    type: string;
    description?: string;
    facilityType: string;
    [key: string]: any;
  };
  geometry: {
    type: string;
    coordinates: number[] | number[][];
  };
  [key: string]: any;
}

interface MapData {
  type: string;
  features: MapFeature[];
}

interface MapStore {
  mapData: MapData | null;
  selectedDestination: string | null;
  setMapData: (data: MapData) => void;
  setSelectedDestination: (destination: string | null) => void;
}

export const useStationMapStore = create<MapStore>((set) => ({
  mapData: null,
  selectedDestination: null,
  setMapData: (data) => set({ mapData: data }),
  setSelectedDestination: (destination) => set({ selectedDestination: destination }),
})); 