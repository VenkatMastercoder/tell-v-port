export const KSRBengaluruBoundary = [
  [16.651496, 74.259628], // Southwest, moved down by 0.0003
  [16.652770, 74.268994], // Southeast, moved down by 0.0003
  [16.65707, 74.26788],   // Northeast, moved down by 0.0003
  [16.656173, 74.259124], // Northwest, moved down by 0.0003
  [16.651496, 74.259628]  // Closing point, moved down by 0.0003
];

export const initialMapState = {
  center: [16.654283, 74.263951], // Adjusted center point
  zoom: 19,
  bounds: [
    [16.651496 - 0.0002, 74.259124 - 0.0002],
    [16.65707 + 0.0002, 74.268994 + 0.0002]
  ]
};

export const ChennaiCentral = [
  [13.07940, 80.27283],  // Moved down by 0.002
  [13.08020, 80.27686],  // Moved down by 0.002
  [13.08912, 80.27568],  // Moved down by 0.002
  [13.08885, 80.27186],  // Moved down by 0.002
  [13.08043, 80.27543]   // Moved down by 0.002
];

export const initialMapStateChennai = {
  center: [13.08043, 80.27543],  // Adjusted center to match new coordinates
  zoom: 17,
  bounds: [
    [13.07940 - 0.0002, 80.27186 - 0.0002],  // Updated bounds with new coordinates
    [13.08912 + 0.0002, 80.27686 + 0.0002]
  ]
};