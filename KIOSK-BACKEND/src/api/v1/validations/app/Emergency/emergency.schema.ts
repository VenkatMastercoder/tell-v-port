import * as z from "zod";

export const GetMapByMapTypeSchemasqs = z.object({
  map_type: z.enum(["MAP2D", "MAP3D"]),
});
