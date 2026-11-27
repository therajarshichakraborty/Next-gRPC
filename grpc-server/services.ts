import type { Server } from "@grpc/grpc-js";
import { UserServiceService } from "@/generated/proto/user";
import { usersController } from "@/features/users/server/users.controller";

export function registerServices(server: Server) {
  server.addService(UserServiceService, usersController);
}
