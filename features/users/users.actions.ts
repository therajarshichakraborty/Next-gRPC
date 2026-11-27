"use server";

import { revalidatePath } from "next/cache";
import { Validator } from "@/lib/validator/validator";
import { assertRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { usersClient } from "./users.client";
import { createUserSchema } from "../../lib/validator/users.schemas";

export async function createUserAction(formData: FormData) {
  await assertRateLimit("users:create", RATE_LIMITS.strict);
  await usersClient.create(Validator.parseFormData(createUserSchema, formData));
  revalidatePath("/users");
}
