import { z } from "zod";
import { ApiError } from "@/lib/http/api-error";

export interface ValidationIssue {
  path: string;
  message: string;
}

export class Validator {
  private constructor() {}

  static formatIssues(error: z.ZodError): ValidationIssue[] {
    return error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }));
  }

  static parse<S extends z.ZodType>(schema: S, data: unknown): z.infer<S> {
    const result = schema.safeParse(data);
    if (!result.success) {
      throw ApiError.badRequest("Validation failed", Validator.formatIssues(result.error));
    }
    return result.data;
  }

  static async parseAsync<S extends z.ZodType>(schema: S, data: unknown): Promise<z.infer<S>> {
    const result = await schema.safeParseAsync(data);
    if (!result.success) {
      throw ApiError.badRequest("Validation failed", Validator.formatIssues(result.error));
    }
    return result.data;
  }

  static safeParse<S extends z.ZodType>(
    schema: S,
    data: unknown
  ): { success: true; data: z.infer<S> } | { success: false; issues: ValidationIssue[] } {
    const result = schema.safeParse(data);
    return result.success
      ? { success: true, data: result.data }
      : { success: false, issues: Validator.formatIssues(result.error) };
  }

  static parseFormData<S extends z.ZodType>(schema: S, formData: FormData): z.infer<S> {
    const obj: Record<string, FormDataEntryValue | FormDataEntryValue[]> = {};
    for (const key of new Set(formData.keys())) {
      const values = formData.getAll(key);
      obj[key] = values.length > 1 ? values : values[0];
    }
    return Validator.parse(schema, obj);
  }
}
