import { status, type ServiceError } from "@grpc/grpc-js";
import type { UserServiceServer, User } from "../../generated/proto/user";
import { prisma } from "../db";
import { Prisma } from "../../generated/prisma/client";

const toProto = (u: { id: string; email: string; name: string; createdAt: Date }): User => ({
  id: u.id,
  email: u.email,
  name: u.name,
  createdAt: u.createdAt.toISOString(),
});

const grpcError = (code: status, message: string): Partial<ServiceError> => ({ code, message });

export const userService: UserServiceServer = {
  async createUser(call, callback) {
    const { email, name } = call.request;
    if (!email || !name) {
      return callback(grpcError(status.INVALID_ARGUMENT, "email and name are required"));
    }
    try {
      const user = await prisma.user.create({ data: { email, name } });
      callback(null, toProto(user));
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
        return callback(grpcError(status.ALREADY_EXISTS, "email already exists"));
      }
      callback(grpcError(status.INTERNAL, "failed to create user"));
    }
  },

  async getUser(call, callback) {
    const user = await prisma.user.findUnique({ where: { id: call.request.id } });
    if (!user) return callback(grpcError(status.NOT_FOUND, "user not found"));
    callback(null, toProto(user));
  },

  async listUsers(call, callback) {
    const limit = Math.min(call.request.limit || 20, 100);
    const users = await prisma.user.findMany({ take: limit, orderBy: { createdAt: "desc" } });
    callback(null, { users: users.map(toProto) });
  },
};