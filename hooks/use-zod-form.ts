import * as React from "react";
import { useForm, type FieldValues, type Path, type UseFormProps } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";

import type { ApiErrorJSON } from "@/lib/api-error";
import type { ValidationIssue } from "@/lib/validator";

/**
 * `react-hook-form` pre-wired with a zod schema (e.g. `UserSchemas.create`).
 * `setServerErrors` maps an `ApiErrorJSON` from a server action back onto the
 * form: field issues go to their fields, anything else to `errors.root.server`.
 *
 * @example
 * const form = useZodForm(UserSchemas.create, { defaultValues: { name: "", email: "" } });
 * const onSubmit = form.handleSubmit(async (values) => {
 *   const res = await createUser(values);
 *   if (!res.success) form.setServerErrors(res);
 * });
 */
export function useZodForm<S extends z.ZodType<FieldValues, FieldValues>>(
  schema: S,
  props?: Omit<UseFormProps<z.input<S>, unknown, z.output<S>>, "resolver">
) {
  const form = useForm<z.input<S>, unknown, z.output<S>>({
    ...props,
    resolver: zodResolver(schema),
  });

  const { setError } = form;

  const setServerErrors = React.useCallback(
    (error: ApiErrorJSON) => {
      const issues = Array.isArray(error.details) ? (error.details as ValidationIssue[]) : [];

      if (issues.length === 0) {
        setError("root.server", { type: "server", message: error.message });
        return;
      }

      for (const issue of issues) {
        setError(issue.path as Path<z.input<S>>, { type: "server", message: issue.message });
      }
    },
    [setError]
  );

  return Object.assign(form, { setServerErrors });
}
