import { ApiResponse, type ApiResult } from "@/lib/api-resonse";

/**
 * Wraps async functions so thrown errors become uniform API results instead
 * of unhandled exceptions.
 */
export class AsyncHandler {
  /**
   * For server actions: returns a plain `ApiResult` (serialisable across the
   * server/client boundary).
   *
   * @example
   * export const createUser = AsyncHandler.action(async (input) =>
   *   ApiResponse.created(await grpc.users.create(input))
   * );
   */
  static action<TArgs extends unknown[], TData>(
    fn: (...args: TArgs) => Promise<ApiResponse<TData> | TData>
  ): (...args: TArgs) => Promise<ApiResult<TData>> {
    return async (...args) => {
      try {
        const result = await fn(...args);
        return result instanceof ApiResponse ? result.toJSON() : ApiResponse.ok(result).toJSON();
      } catch (error) {
        AsyncHandler.log(error);
        return ApiResponse.error(error);
      }
    };
  }

  /**
   * For route handlers (`app/api/.../route.ts`): returns a Web `Response`.
   *
   * @example
   * export const GET = AsyncHandler.route(async () => ApiResponse.ok(await grpc.users.list({ limit: 20 })));
   */
  static route<TArgs extends unknown[], TData>(
    fn: (...args: TArgs) => Promise<ApiResponse<TData> | Response | TData>
  ): (...args: TArgs) => Promise<Response> {
    return async (...args) => {
      try {
        const result = await fn(...args);
        if (result instanceof Response) return result;
        if (result instanceof ApiResponse) return result.toResponse();
        return ApiResponse.ok(result).toResponse();
      } catch (error) {
        AsyncHandler.log(error);
        return ApiResponse.errorResponse(error);
      }
    };
  }

  /**
   * Runs a promise and returns a `[error, data]` tuple instead of throwing.
   */
  static async safe<T>(promise: Promise<T>): Promise<[unknown, null] | [null, T]> {
    try {
      return [null, await promise];
    } catch (error) {
      return [error, null];
    }
  }

  private static log(error: unknown) {
    if (process.env.NODE_ENV !== "production") console.error("[AsyncHandler]", error);
  }
}
