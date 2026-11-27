import { prisma } from "@/grpc-server/db";
import { Prisma, type PrismaClient, type User } from "@/generated/prisma/client";
import { ApiError } from "@/lib/http/api-error";

export class UsersRepository {
  constructor(private readonly db: PrismaClient = prisma) {}

  async create(data: Prisma.UserCreateInput): Promise<User> {
    try {
      return await this.db.user.create({ data });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
        throw ApiError.conflict("Email already exists");
      }
      throw e;
    }
  }

  findById(id: string) {
    return this.db.user.findUnique({ where: { id } });
  }

  findByEmail(email: string) {
    return this.db.user.findUnique({ where: { email } });
  }

  findMany({ take, skip = 0 }: { take: number; skip?: number }) {
    return this.db.user.findMany({ take, skip, orderBy: { createdAt: "desc" } });
  }
}
