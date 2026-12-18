// useAmenityStore.js
import { create } from "zustand";
import { buildNavGraph } from "nav-engine";

export const useMapStore = create((set) => ({
  mapData: null,
  /** Walkway graph built from mapData by nav-engine (routing, instructions, levels). */
  graph: null,
  mapSource: null,
  selectedDestination: null,
  accessible: false,
  setMapData: (data, source = "server") => {
    let graph = null;
    try {
      graph = buildNavGraph(data);
      if (graph.warnings.length) console.warn("Navigation graph warnings:", graph.warnings);
    } catch (e) {
      console.error("Could not build the navigation graph:", e);
    }
    set({ mapData: data, graph, mapSource: source });
  },
  setSelectedDestination: (destination) => set({ selectedDestination: destination }),
  setAccessible: (accessible) => set({ accessible }),
}));
