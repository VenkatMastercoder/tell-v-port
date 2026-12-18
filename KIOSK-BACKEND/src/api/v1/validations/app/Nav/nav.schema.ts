import * as z from "zod";

export const NavRouteSchema = z.object({
  from: z.object({
    kioskId: z.string().optional(),
    facilityId: z.string().optional(),
    lng: z.number().optional(),
    lat: z.number().optional(),
    level: z.number().int().optional(),
  }),
  to: z.object({ facilityId: z.string().optional(), facilityName: z.string().optional(), facilityType: z.string().optional() }),
  accessible: z.boolean().optional(),
  departureInSeconds: z.number().optional(),
});

export const KioskObservationSchema = z.object({
  kioskId: z.string().min(1),
  commissioning: z.boolean().optional(),
  observations: z
    .array(z.object({ beaconId: z.string().min(1), rssi: z.number().min(-127).max(0), count: z.number().int().nonnegative().optional() }))
    .max(500),
});
