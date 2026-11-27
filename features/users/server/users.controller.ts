import type { UserServiceServer } from "@/generated/proto/user";
import { unaryHandler } from "@/lib/grpc/server";
import { Validator } from "@/lib/validator/validator";
import {
  createUserSchema,
  listUsersSchema,
  userIdSchema,
} from "../../../lib/validator/users.schemas";
import { toUserProto } from "./users.mapper";
import { UsersService } from "./users.service";

const service = new UsersService();

export const usersController: UserServiceServer = {
  createUser: unaryHandler(async (req) =>
    toUserProto(await service.create(Validator.parse(createUserSchema, req)))
  ),

  getUser: unaryHandler(async (req) =>
    toUserProto(await service.getById(Validator.parse(userIdSchema, req).id))
  ),

  listUsers: unaryHandler(async (req) => {
    const input = Validator.parse(listUsersSchema, { limit: req.limit || undefined });
    return { users: (await service.list(input)).map(toUserProto) };
  }),
};
