// Create a new file: src/utils/facilityIcons.js

import L from "leaflet";

const createCustomIcon = (iconContent, backgroundColor = "#2F2F8F") => {
  return L.divIcon({
    html: `
      <div style="
        background-color: ${backgroundColor};
        color: white;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        font-size: 20px;
      ">
        ${iconContent}
      </div>
    `,
    className: "custom-facility-icon",
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  });
};

export const facilityIcons = {
  platform: createCustomIcon("🚉", "#2F2F8F"), // Dark blue for platforms
  entrance: createCustomIcon("🚪", "#00A36C"), // Green for entrances/exits
  exit: createCustomIcon("🚪", "#D22B2B"), // Red for exits
  ticket_counter: createCustomIcon("🎫", "#F4C430"), // Yellow for tickets
  restroom: createCustomIcon("🚻", "#1560BD"), // Blue for restrooms
  food_court: createCustomIcon("🍽️", "#FF6B6B"), // Coral for food
  // Purple for waiting areas
  information_desk: createCustomIcon("ℹ️", "#2F2F8F"), // Blue for info
  parking: createCustomIcon("🅿️", "#1E90FF"), // Blue for parking
  // Pink for shops
  stairs: createCustomIcon("🪜", "#808081"), // Gray for stairs
  elevator: createCustomIcon("⬆️", "#808080"), // Gray for elevators
};

export const getFacilityIcon = (facilityType) => {
  return facilityIcons[facilityType] || createCustomIcon("📍", "#2F2F8F"); // Default marker
};
