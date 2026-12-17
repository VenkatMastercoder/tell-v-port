import * as z from 'zod';
import { RequestDummyIdsSchema } from './schema';

export type RequestDummyIdsValues = z.infer<typeof RequestDummyIdsSchema>;