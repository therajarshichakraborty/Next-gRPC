import { z } from "zod";
import { ApiError } from "@/lib/api-error";

export interface ValidationIssue {
  path: string;
  message: string;
}

/** Zod-based validation helpers that throw `ApiError.badRequest` on failure. */
export class Validator {
  private constructor() {}

  static formatIssues(error: z.ZodError): ValidationIssue[] {
    return error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }));
  }

  /** Parses `data`, throwing a 400 ApiError with field issues if invalid. */
  static parse<S extends z.ZodType>(schema: S, data: unknown): z.infer<S> {
    const result = schema.safeParse(data);
    if (!result.success) {
      throw ApiError.badRequest("Validation failed", Validator.formatIssues(result.error));
    }
    return result.data;
  }

  /** Async variant for schemas with async refinements/transforms. */
  static async parseAsync<S extends z.ZodType>(schema: S, data: unknown): Promise<z.infer<S>> {
    const result = await schema.safeParseAsync(data);
    if (!result.success) {
      throw ApiError.badRequest("Validation failed", Validator.formatIssues(result.error));
    }
    return result.data;
  }

  /** Non-throwing variant. */
  static safeParse<S extends z.ZodType>(
    schema: S,
    data: unknown
  ): { success: true; data: z.infer<S> } | { success: false; issues: ValidationIssue[] } {
    const result = schema.safeParse(data);
    return result.success
      ? { success: true, data: result.data }
      : { success: false, issues: Validator.formatIssues(result.error) };
  }

  /**
   * Converts FormData to an object (repeated keys become arrays, File entries
   * are kept) and validates it.
   */
  static parseFormData<S extends z.ZodType>(schema: S, formData: FormData): z.infer<S> {
    const obj: Record<string, FormDataEntryValue | FormDataEntryValue[]> = {};
    for (const key of new Set(formData.keys())) {
      const values = formData.getAll(key);
      obj[key] = values.length > 1 ? values : values[0];
    }
    return Validator.parse(schema, obj);
  }
}

/* ------------------------------- schemas -------------------------------- */

export class UserSchemas {
  private constructor() {}

  static readonly create = z.object({
    name: z.string().trim().min(1, "Name is required").max(100),
    email: z.email("Invalid email").trim().toLowerCase(),
  });

  static readonly get = z.object({
    id: z.string().min(1, "id is required"),
  });

  static readonly list = z.object({
    limit: z.coerce.number().int().min(1).max(100).default(20),
  });
}

export type CreateUserInput = z.infer<typeof UserSchemas.create>;
export type GetUserInput = z.infer<typeof UserSchemas.get>;
export type ListUsersInput = z.infer<typeof UserSchemas.list>;
