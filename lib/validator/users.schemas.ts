import { z } from "zod";

export const createUserSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.email("Invalid email").trim().toLowerCase(),
});

export const userIdSchema = z.object({
  id: z.string().min(1, "id is required"),
});

export const listUsersSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UserIdInput = z.infer<typeof userIdSchema>;
export type ListUsersInput = z.infer<typeof listUsersSchema>;
