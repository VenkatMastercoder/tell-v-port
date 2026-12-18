/**
 * Backend base URL. Set EXPO_PUBLIC_API_URL in .env (Expo 50 inlines EXPO_PUBLIC_* at build time);
 * on a phone use the laptop's LAN IP, e.g. http://192.168.1.20:8001 (not localhost).
 */
export const API_URL: string = process.env.EXPO_PUBLIC_API_URL || "https://tell-v-port-production.up.railway.app";
