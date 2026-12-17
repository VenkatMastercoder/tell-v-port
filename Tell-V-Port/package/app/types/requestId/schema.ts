import * as z from 'zod';

export const RequestDummyIdsSchema = z.object({
  user_id: z.string().min(1, { message: "User ID is required" }),
  requested_count: z.number().min(1, { message: "Requested count must be at least 1" }),
});