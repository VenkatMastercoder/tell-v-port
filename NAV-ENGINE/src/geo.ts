/** Geometry helpers: a local metric frame around the station, and 2D vector maths. */

export interface LatLng {
  lat: number;
  lng: number;
}

export interface XY {
  x: number;
  y: number;
}

const EARTH_RADIUS = 6378137; // WGS-84 equatorial radius, metres
const DEG = Math.PI / 180;

/**
 * Equirectangular projection around an origin. Over a station (< 1 km) the error is below 1 cm,
 * which is far smaller than BLE positioning error, and the maths stays simple and invertible.
 */
export class LocalFrame {
  readonly origin: LatLng;
  private readonly cosLat: number;

  constructor(origin: LatLng) {
    this.origin = origin;
    this.cosLat = Math.cos(origin.lat * DEG);
  }

  /** GeoJSON order: [lng, lat] -> metres east (x) and north (y) of the origin. */
  toXY(lng: number, lat: number): XY {
    return {
      x: (lng - this.origin.lng) * DEG * EARTH_RADIUS * this.cosLat,
      y: (lat - this.origin.lat) * DEG * EARTH_RADIUS,
    };
  }

  /** Metres -> [lng, lat] (GeoJSON order). */
  toLngLat(x: number, y: number): [number, number] {
    return [
      this.origin.lng + x / (DEG * EARTH_RADIUS * this.cosLat),
      this.origin.lat + y / (DEG * EARTH_RADIUS),
    ];
  }
}

export const dist2 = (a: XY, b: XY) => Math.hypot(a.x - b.x, a.y - b.y);

/** Vertical position of a level's floor, metres. Level 0 = concourse/platforms, 1 = foot-over-bridge. */
export const LEVEL_HEIGHT = 6;

export function dist3(a: XY, aLevel: number, aHeight: number, b: XY, bLevel: number, bHeight: number): number {
  const dz = aLevel * LEVEL_HEIGHT + aHeight - (bLevel * LEVEL_HEIGHT + bHeight);
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2 + dz * dz);
}

/** Closest point on segment ab to p, with t in [0, 1] along the segment. */
export function projectOnSegment(p: XY, a: XY, b: XY): { t: number; point: XY; distance: number } {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const point = { x: a.x + t * dx, y: a.y + t * dy };
  return { t, point, distance: dist2(p, point) };
}

/** Intersection of segments p1p2 and p3p4 (proper or touching), or null. */
export function segmentIntersection(p1: XY, p2: XY, p3: XY, p4: XY): { t: number; u: number; point: XY } | null {
  const d = (p2.x - p1.x) * (p4.y - p3.y) - (p2.y - p1.y) * (p4.x - p3.x);
  if (Math.abs(d) < 1e-12) return null;
  const t = ((p3.x - p1.x) * (p4.y - p3.y) - (p3.y - p1.y) * (p4.x - p3.x)) / d;
  const u = ((p3.x - p1.x) * (p2.y - p1.y) - (p3.y - p1.y) * (p2.x - p1.x)) / d;
  if (t < -1e-9 || t > 1 + 1e-9 || u < -1e-9 || u > 1 + 1e-9) return null;
  return { t, u, point: { x: p1.x + t * (p2.x - p1.x), y: p1.y + t * (p2.y - p1.y) } };
}

/** Signed turn angle in degrees from heading a->b to heading b->c (positive = left / counter-clockwise). */
export function turnAngle(a: XY, b: XY, c: XY): number {
  const h1 = Math.atan2(b.y - a.y, b.x - a.x);
  const h2 = Math.atan2(c.y - b.y, c.x - b.x);
  let d = (h2 - h1) / DEG;
  while (d > 180) d -= 360;
  while (d < -180) d += 360;
  return d;
}
