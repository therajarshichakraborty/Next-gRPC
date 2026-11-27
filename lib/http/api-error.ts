import { status as GrpcStatus, type ServiceError } from "@grpc/grpc-js";

export interface ApiErrorJSON {
  success: false;
  statusCode: number;
  code: string;
  message: string;
  details?: unknown;
}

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

  static tooManyRequests(message = "Too many requests") {
    return new ApiError(429, message, "TOO_MANY_REQUESTS");
  }

  static internal(message = "Internal server error", details?: unknown) {
    return new ApiError(500, message, "INTERNAL", details);
  }

  static unavailable(message = "Service unavailable") {
    return new ApiError(503, message, "UNAVAILABLE");
  }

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

  static fromGrpc(error: ServiceError) {
    const [statusCode, code] = ApiError.GRPC_TO_HTTP[error.code as GrpcStatus] ?? [500, "INTERNAL"];
    return new ApiError(statusCode, error.details || error.message, code);
  }

  private static readonly CONNECTION_CODES = new Set([
    "ECONNREFUSED",
    "ECONNRESET",
    "ETIMEDOUT",
    "ENOTFOUND",
    "P1001",
    "P1002",
  ]);

  static isConnectionError(error: unknown): boolean {
    if (!(error instanceof Error)) return false;
    const { code, name, cause } = error as Error & { code?: unknown; cause?: unknown };
    if (name === "PrismaClientInitializationError") return true;
    if (typeof code === "string" && ApiError.CONNECTION_CODES.has(code)) return true;
    return cause !== undefined && cause !== error && ApiError.isConnectionError(cause);
  }

  static from(error: unknown) {
    if (error instanceof ApiError) return error;
    if (ApiError.isGrpcError(error)) return ApiError.fromGrpc(error);
    if (ApiError.isConnectionError(error)) return ApiError.unavailable("Database is unreachable");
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
