import * as z from 'zod';

export const UserSchema = z.object({
  name: z.string().min(1, "Name is required"),
  age: z.string().regex(/^\d+$/, "Age must be a numeric string"),
  mobile_number: z.string().min(10).max(10, "Mobile number must be between 10 digits"),
  email: z.string().email().optional(),
  address: z.object({}).optional(), 
  role: z.string(),
  parent_id: z.string().min(1, "Parent ID is required"), 
});
// z.enum(["COMPANY", "CUSTOMER", "ZONAL", "FRANCHISE_PARTNER", "DISTRIBUTOR"])