import type { User } from "@/generated/prisma/client";
import { ApiError } from "@/lib/http/api-error";
import type { CreateUserInput, ListUsersInput } from "../../../lib/validator/users.schemas";
import { UsersRepository } from "../../../prisma/repository/users.repository";

export class UsersService {
  constructor(private readonly repo = new UsersRepository()) {}

  async create(input: CreateUserInput): Promise<User> {
    if (await this.repo.findByEmail(input.email)) throw ApiError.conflict("Email already exists");
    return this.repo.create(input);
  }

  async getById(id: string): Promise<User> {
    const user = await this.repo.findById(id);
    if (!user) throw ApiError.notFound("User not found");
    return user;
  }

  list({ limit }: ListUsersInput): Promise<User[]> {
    return this.repo.findMany({ take: limit });
  }
}
