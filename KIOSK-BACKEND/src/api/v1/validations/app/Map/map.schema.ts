import * as z from "zod";

export const GetMapByMapTsdypeSchema = z.object({
  map_type: z.enum(["MAP2D", "MAP3D"]),
});
