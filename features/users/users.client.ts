import "server-only";
import {
  UserServiceClient,
  type CreateUserRequest,
  type GetUserRequest,
  type ListUsersRequest,
  type ListUsersResponse,
  type User,
} from "@/generated/proto/user";
import { getClient, unary } from "@/lib/grpc/client";

const client = () => getClient("users", UserServiceClient);

export const usersClient = {
  create: (req: CreateUserRequest) => unary<User>((cb) => client().createUser(req, cb)),
  get: (req: GetUserRequest) => unary<User>((cb) => client().getUser(req, cb)),
  list: (req: ListUsersRequest) => unary<ListUsersResponse>((cb) => client().listUsers(req, cb)),
};
