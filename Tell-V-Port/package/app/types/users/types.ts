import * as z from 'zod';
import { UserSchema } from './schema';

export type UserData = z.infer<typeof UserSchema>;