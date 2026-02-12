import { z } from "zod";
import { createSelectSchema } from 'drizzle-zod';
import { user as userTable } from "../db/models";

export const selectUserSchema = createSelectSchema(userTable);
export const createUserSchema = z.object({
  name: z.string().min(5).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(100),
  isActive: z.boolean().default(true),
});
export const updateUserSchema = z.object({
  id: z.string(),
  name: z.string().min(5).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(100).nullable(),
  isActive: z.boolean().default(true),
});


export type SelectUser = z.infer<typeof selectUserSchema>;
export type CreateUser = z.infer<typeof createUserSchema>;
export type UpdateUser = z.infer<typeof updateUserSchema>;
