import { z } from "zod";

export const createUserSchema = z.object({ name: z.string().trim().min(1).max(100) });
export const updateUserSchema = createUserSchema;
export type UserInput = z.infer<typeof createUserSchema>;
