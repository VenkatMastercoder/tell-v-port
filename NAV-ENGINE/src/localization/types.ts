import type { GraphPos } from "../graph";
import type { Scan } from "../rssi";

export interface Estimate {
  x: number;
  y: number;
  /** Floor level if the method can tell; otherwise undefined (level comes from snapping). */
  level?: number;
  /** Position on the walkway graph, when the method works on the graph. */
  pos?: GraphPos;
  /** Spread of the estimate (m), when the method has one. */
  spread?: number;
}

/** Known starting point, e.g. the kiosk where the passenger scanned the hand-off QR code. */
export interface InitHint {
  x: number;
  y: number;
  level: number;
  sigma: number;
}

export interface Localizer {
  readonly name: string;
  reset(init?: InitHint): void;
  /** Process one scan window; dt = seconds since the previous call. */
  update(scan: Scan, dt: number): Estimate | null;
}
