// useAmenityStore.js
import { create } from "zustand";

export const useMapStore = create((set) => ({
  mapData: null,
  selectedDestination: null,
  setMapData: (data) => set({ mapData: data }),
  setSelectedDestination: (destination) => set({ selectedDestination: destination }),
}));