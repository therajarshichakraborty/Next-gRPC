import { status as GrpcStatus, type ServiceError } from "@grpc/grpc-js";

export interface ApiErrorJSON {
  success: false;
  statusCode: number;
  code: string;
  message: string;
  details?: unknown;
}

/**
 * Application-level error carrying an HTTP status code, a machine-readable
 * code and optional details (e.g. validation issues).
 */
export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(statusCode: number, message: string, code = "ERROR", details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  /* ------------------------------ factories ------------------------------ */

  static badRequest(message = "Bad request", details?: unknown) {
    return new ApiError(400, message, "BAD_REQUEST", details);
  }

  static unauthorized(message = "Unauthorized") {
    return new ApiError(401, message, "UNAUTHORIZED");
  }

  static forbidden(message = "Forbidden") {
    return new ApiError(403, message, "FORBIDDEN");
  }

  static notFound(message = "Not found") {
    return new ApiError(404, message, "NOT_FOUND");
  }

  static conflict(message = "Conflict") {
    return new ApiError(409, message, "CONFLICT");
  }

  static internal(message = "Internal server error", details?: unknown) {
    return new ApiError(500, message, "INTERNAL", details);
  }

  static unavailable(message = "Service unavailable") {
    return new ApiError(503, message, "UNAVAILABLE");
  }

  /* ------------------------------ conversion ----------------------------- */

  private static readonly GRPC_TO_HTTP: Partial<Record<GrpcStatus, [number, string]>> = {
    [GrpcStatus.INVALID_ARGUMENT]: [400, "BAD_REQUEST"],
    [GrpcStatus.FAILED_PRECONDITION]: [400, "BAD_REQUEST"],
    [GrpcStatus.OUT_OF_RANGE]: [400, "BAD_REQUEST"],
    [GrpcStatus.UNAUTHENTICATED]: [401, "UNAUTHORIZED"],
    [GrpcStatus.PERMISSION_DENIED]: [403, "FORBIDDEN"],
    [GrpcStatus.NOT_FOUND]: [404, "NOT_FOUND"],
    [GrpcStatus.ALREADY_EXISTS]: [409, "CONFLICT"],
    [GrpcStatus.ABORTED]: [409, "CONFLICT"],
    [GrpcStatus.RESOURCE_EXHAUSTED]: [429, "TOO_MANY_REQUESTS"],
    [GrpcStatus.CANCELLED]: [499, "CANCELLED"],
    [GrpcStatus.UNIMPLEMENTED]: [501, "NOT_IMPLEMENTED"],
    [GrpcStatus.UNAVAILABLE]: [503, "UNAVAILABLE"],
    [GrpcStatus.DEADLINE_EXCEEDED]: [504, "TIMEOUT"],
  };

  static isGrpcError(error: unknown): error is ServiceError {
    return (
      error instanceof Error &&
      typeof (error as Partial<ServiceError>).code === "number" &&
      "details" in error
    );
  }

  /** Maps a gRPC ServiceError to an ApiError with the matching HTTP status. */
  static fromGrpc(error: ServiceError) {
    const [statusCode, code] = ApiError.GRPC_TO_HTTP[error.code as GrpcStatus] ?? [500, "INTERNAL"];
    return new ApiError(statusCode, error.details || error.message, code);
  }

  /** Normalises any thrown value into an ApiError. */
  static from(error: unknown) {
    if (error instanceof ApiError) return error;
    if (ApiError.isGrpcError(error)) return ApiError.fromGrpc(error);
    if (error instanceof Error) return ApiError.internal(error.message);
    return ApiError.internal();
  }

  toJSON(): ApiErrorJSON {
    return {
      success: false,
      statusCode: this.statusCode,
      code: this.code,
      message: this.message,
      ...(this.details !== undefined && { details: this.details }),
    };
  }
}
