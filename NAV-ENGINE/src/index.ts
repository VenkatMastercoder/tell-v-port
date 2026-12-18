/**
 * nav-engine: BLE beacon + digital kiosk indoor navigation for railway stations.
 * Everything a client needs (kiosk web app, admin panel, backend, phone WebView) is exported here.
 */
export * from "./geo";
export * from "./rng";
export * from "./graph";
export * from "./routing";
export * from "./rssi";
export * from "./calibration";
export * from "./metrics";
export * from "./localization/types";
export * from "./localization/baselines";
export { GraphParticleFilter, FreeParticleFilter, type ParticleFilterOptions } from "./localization/particle";
export * from "./placement";
export { makeStation, STATION_ORIGIN, type StationSpec } from "./sim/station";
export { NavigationSession, type SessionOptions, type SessionUpdate } from "./session";
