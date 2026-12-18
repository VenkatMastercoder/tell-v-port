// Runtime configuration of the kiosk web app.
// VITE_API_URL: Tell-V-Port backend (default: local backend).
// Kiosk identity: ?kiosk=K1 in the URL, or VITE_KIOSK_ID; it decides where "You are here" is and
// which kiosk the passenger's phone is handed off from.
// VITE_HANDOFF_URL: link encoded in the hand-off QR code (deep link of the phone app).
export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8001").replace(/\/$/, "");

const params = new URLSearchParams(window.location.search);
export const KIOSK_ID = params.get("kiosk") || import.meta.env.VITE_KIOSK_ID || "K1";
export const DEBUG_BEACONS = params.get("debug") === "1";
export const HANDOFF_URL = import.meta.env.VITE_HANDOFF_URL || "tellvport://navigate";
