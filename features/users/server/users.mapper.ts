import type { User as UserEntity } from "@/generated/prisma/client";
import type { User as UserProto } from "@/generated/proto/user";

export const toUserProto = (u: UserEntity): UserProto => ({
  id: u.id,
  email: u.email,
  name: u.name,
  createdAt: u.createdAt.toISOString(),
});
