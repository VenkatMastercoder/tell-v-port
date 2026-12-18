/**
 * Turn a raw BLE advertisement into the beacon id used on the station map (the admin panel's
 * "Beacon ID" field). Supported formats:
 *   - iBeacon (Apple manufacturer data 0x004C, type 0x02 0x15): id = "<major>-<minor>"
 *   - Eddystone-UID (service 0xFEAA, frame 0x00):               id = "<instance hex, 12 chars>"
 *   - anything else with a local name (e.g. ESP32 "B12"):        id = name
 * Kept free of React Native imports so it can be unit-tested anywhere.
 */
export interface RawAdvertisement {
  id: string; // OS device id (MAC on Android, UUID on iOS)
  name?: string | null;
  rssi: number | null;
  manufacturerData?: string | null; // base64
  serviceData?: Record<string, string> | null; // uuid -> base64
}

const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

export function base64ToBytes(b64: string): Uint8Array {
  const clean = b64.replace(/[^A-Za-z0-9+/]/g, "");
  const out: number[] = [];
  let buf = 0;
  let bits = 0;
  for (const ch of clean) {
    buf = (buf << 6) | B64.indexOf(ch);
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out.push((buf >> bits) & 0xff);
    }
  }
  return new Uint8Array(out);
}

const hex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");

export function beaconIdOf(adv: RawAdvertisement): string | null {
  if (adv.manufacturerData) {
    const m = base64ToBytes(adv.manufacturerData);
    // company id 0x004C little-endian, then 0x02 0x15, 16-byte UUID, major, minor, tx power
    if (m.length >= 25 && m[0] === 0x4c && m[1] === 0x00 && m[2] === 0x02 && m[3] === 0x15) {
      const major = (m[20] << 8) | m[21];
      const minor = (m[22] << 8) | m[23];
      return `${major}-${minor}`;
    }
  }
  if (adv.serviceData) {
    const key = Object.keys(adv.serviceData).find((k) => k.toLowerCase().startsWith("0000feaa") || k.toLowerCase() === "feaa");
    if (key) {
      const d = base64ToBytes(adv.serviceData[key]);
      if (d.length >= 18 && d[0] === 0x00) return hex(d.slice(12, 18));
    }
  }
  return adv.name ? adv.name.trim() : null;
}
