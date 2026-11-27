"use server";

import { revalidatePath } from "next/cache";
import { users } from "@/lib/grpc-client";

export async function createUserAction(formData: FormData) {
  await users.create({
    email: String(formData.get("email") ?? ""),
    name: String(formData.get("name") ?? ""),
  });
  revalidatePath("/users");
}