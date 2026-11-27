import { ApiError, type ApiErrorJSON } from "@/lib/api-error";

export interface ApiSuccessJSON<T> {
  success: true;
  statusCode: number;
  message: string;
  data: T;
}

/** Plain, serialisable result — safe to return from server actions. */
export type ApiResult<T> = ApiSuccessJSON<T> | ApiErrorJSON;

/** Uniform success response wrapper. */
export class ApiResponse<T = unknown> {
  public readonly success = true as const;

  constructor(
    public readonly statusCode: number,
    public readonly data: T,
    public readonly message = "Success"
  ) {}

  static ok<T>(data: T, message = "Success") {
    return new ApiResponse(200, data, message);
  }

  static created<T>(data: T, message = "Created") {
    return new ApiResponse(201, data, message);
  }

  static noContent(message = "No content") {
    return new ApiResponse(204, null, message);
  }

  /** Builds a plain error result from any thrown value. */
  static error(error: unknown): ApiErrorJSON {
    return ApiError.from(error).toJSON();
  }

  toJSON(): ApiSuccessJSON<T> {
    return {
      success: this.success,
      statusCode: this.statusCode,
      message: this.message,
      data: this.data,
    };
  }

  /** Converts to a Web `Response` for route handlers. */
  toResponse(init?: ResponseInit): Response {
    if (this.statusCode === 204) return new Response(null, { ...init, status: 204 });
    return Response.json(this.toJSON(), { ...init, status: this.statusCode });
  }

  static errorResponse(error: unknown, init?: ResponseInit): Response {
    const body = ApiResponse.error(error);
    return Response.json(body, { ...init, status: body.statusCode });
  }
}
