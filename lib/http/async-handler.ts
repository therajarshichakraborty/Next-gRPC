import { ApiResponse, type ApiResult } from "@/lib/http/api-response";

export class AsyncHandler {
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
