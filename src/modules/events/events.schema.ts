import { z } from "zod";

const userIds = z.array(z.string().regex(/^[a-f\d]{24}$/i)).min(1);
export const createEventSchema = z.object({
  name: z.string().trim().min(1).max(200),
  details: z.string().trim(),
});
export const createInstanceSchema = z.object({ date: z.coerce.date() });
export const bulkUsersSchema = z.object({ userIds });
export type CreateEventInput = z.infer<typeof createEventSchema>;
export type CreateInstanceInput = z.infer<typeof createInstanceSchema>;
