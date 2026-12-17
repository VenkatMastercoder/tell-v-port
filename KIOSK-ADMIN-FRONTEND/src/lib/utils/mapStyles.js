import L from "leaflet";

const facilityStyles = {
  platform: {
    marker: {
      icon: "🚂",
      color: "#2563eb", // blue
    },
    polygon: {
      color: "#2563eb",
      fillColor: "#2563eb",
      fillOpacity: 0.2,
      weight: 2,
    },
    polyline: {
      color: "#2563eb",
      weight: 3,
    },
  },
  ticket_counter: {
    marker: {
      icon: "🎫",
      color: "#dc2626", // red
    },
    polygon: {
      color: "#dc2626",
      fillColor: "#dc2626",
      fillOpacity: 0.2,
      weight: 2,
    },
  },
  restroom: {
    marker: {
      icon: "🚻",
      color: "#059669", // green
    },
    polygon: {
      color: "#059669",
      fillColor: "#059669",
      fillOpacity: 0.2,
      weight: 2,
    },
  },
  cloakroom: {
    marker: {
      icon: "🧥",
      color: "#f59e0b", // yellow
    },
    polygon: {
      color: "#f59e0b",
      fillColor: "#f59e0b",
      fillOpacity: 0.2,
      weight: 2,
    },
  },
  parking: {
    marker: {
      icon: "🚗",
      color: "#d97706", // orange
    },
    polygon: {
      color: "#d97706",
      fillColor: "#d97706",
      fillOpacity: 0.2,
      weight: 2,
    },
  },
  waiting_area: {
    marker: {
      icon: "👥",
      color: "#7c3aed", // purple
    },
    polygon: {
      color: "#7c3aed",
      fillColor: "#7c3aed",
      fillOpacity: 0.2,
      weight: 2,
    },
  },
  food_court: {
    marker: {
      icon: "🍴",
      color: "#ea580c", // orange
    },
    polygon: {
      color: "#ea580c",
      fillColor: "#ea580c",
      fillOpacity: 0.2,
      weight: 2,
    },
  },
  entrance: {
    marker: {
      icon: "🚪",
      color: "#0891b2", // cyan
    },
    polygon: {
      color: "#0891b2",
      fillColor: "#0891b2",
      fillOpacity: 0.2,
      weight: 2,
    },
  },
  exit: {
    marker: {
      icon: "🚪",
      color: "#be123c", // pink
    },
    polygon: {
      color: "#be123c",
      fillColor: "#be123c",
      fillOpacity: 0.2,
      weight: 2,
    },
  },
  staircase: {
    marker: {
      icon: "🪜",
      color: "#854d0e", // amber
    },
    polygon: {
      color: "#854d0e",
      fillColor: "#854d0e",
      fillOpacity: 0.2,
      weight: 2,
    },
  },
  elevator: {
    marker: {
      icon: "⬆️",
      color: "#475569", // slate
    },
    polygon: {
      color: "#475569",
      fillColor: "#475569",
      fillOpacity: 0.2,
      weight: 2,
    },
  },
  shop: {
    marker: {
      icon: "🏪",
      color: "#86198f", // fuchsia
    },
    polygon: {
      color: "#86198f",
      fillColor: "#86198f",
      fillOpacity: 0.2,
      weight: 2,
    },
  },
  information_desk: {
    marker: {
      icon: "ℹ️",
      color: "#0f766e", // teal
    },
    polygon: {
      color: "#0f766e",
      fillColor: "#0f766e",
      fillOpacity: 0.2,
      weight: 2,
    },
  },
};

const pathStyles = {
  main_walkway: {
    color: '#404040',    // Dark grey
    weight: 5,           // Thicker for main paths
    opacity: 1,
    lineCap: 'round',
    lineJoin: 'round'
  },
  platform_access: {
    color: '#606060',    // Medium grey
    weight: 4,
    opacity: 1,
    lineCap: 'round',
    lineJoin: 'round'
  },
  service_path: {
    color: '#808080',    // Light grey
    weight: 3,
    opacity: 1,
    lineCap: 'round',
    lineJoin: 'round'
  }
};

// Add a new function to get path styles
export const getPathStyle = (pathType) => {
  return pathStyles[pathType] || pathStyles.main_walkway; // Default to main walkway style
};

export const getFeatureStyle = (facilityType, geometryType) => {
  const style = facilityStyles[facilityType];
  if (!style) return null;

  return style[geometryType] || style.polygon;
};

export const createCustomIcon = (facilityType) => {
  const style = facilityStyles[facilityType];
  if (!style || !style.marker) return null;

  return L.divIcon({
    html: `<div class="flex items-center justify-center w-full h-full" style="font-size: 28px">${style.marker.icon}</div>`,
    className: "custom-marker-icon",
    iconSize: [40, 40], // Reasonable marker size
    iconAnchor: [20, 20], // Half of iconSize
    popupAnchor: [0, -20],
  });
};
export const applyFeatureStyle = (layer, type, isPath = false) => {
  if (!layer || !type) return;

  if (isPath) {
    // Handle path styling
    const pathStyle = getPathStyle(type);
    layer.setStyle(pathStyle);
    return;
  }

  // Existing feature styling logic
  const geometryType =
    layer instanceof L.Marker
      ? "marker"
      : layer instanceof L.Polygon
      ? "polygon"
      : layer instanceof L.Polyline
      ? "polyline"
      : null;

  if (!geometryType) return;

  const style = getFeatureStyle(type, geometryType);

  if (geometryType === "marker") {
    const icon = createCustomIcon(type);
    if (icon) layer.setIcon(icon);
  } else if (style) {
    layer.setStyle(style);
  }
};
