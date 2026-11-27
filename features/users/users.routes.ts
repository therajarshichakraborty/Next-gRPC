import "server-only";
import type { NextRequest } from "next/server";
import { ApiResponse } from "@/lib/http/api-response";
import { AsyncHandler } from "@/lib/http/async-handler";
import { Validator } from "@/lib/validator/validator";
import { usersClient } from "./users.client";
import { createUserSchema, listUsersSchema, userIdSchema } from "../../lib/validator/users.schemas";

type IdContext = { params: Promise<{ id: string }> };

export const usersRoutes = {
  list: AsyncHandler.route(async (req: NextRequest) => {
    const query = Object.fromEntries(req.nextUrl.searchParams);
    const { limit } = Validator.parse(listUsersSchema, query);
    const { users } = await usersClient.list({ limit });
    return ApiResponse.ok(users);
  }),

  create: AsyncHandler.route(async (req: NextRequest) => {
    const body = Validator.parse(createUserSchema, await req.json().catch(() => ({})));
    return ApiResponse.created(await usersClient.create(body));
  }),

  getById: AsyncHandler.route(async (_req: NextRequest, { params }: IdContext) => {
    const { id } = Validator.parse(userIdSchema, await params);
    return ApiResponse.ok(await usersClient.get({ id }));
  }),
};
