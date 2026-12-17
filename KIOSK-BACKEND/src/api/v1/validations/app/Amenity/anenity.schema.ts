import * as z from "zod";

export const GetMapByMapTypeSchema = z.object({
  map_type: z.enum(["MAP2D", "MAP3D"]),
});
