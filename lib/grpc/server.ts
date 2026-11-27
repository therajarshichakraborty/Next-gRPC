import { status, type handleUnaryCall, type ServiceError } from "@grpc/grpc-js";
import { ApiError } from "@/lib/http/api-error";

const HTTP_TO_GRPC: Record<number, status> = {
  400: status.INVALID_ARGUMENT,
  401: status.UNAUTHENTICATED,
  403: status.PERMISSION_DENIED,
  404: status.NOT_FOUND,
  409: status.ALREADY_EXISTS,
  429: status.RESOURCE_EXHAUSTED,
  501: status.UNIMPLEMENTED,
  503: status.UNAVAILABLE,
  504: status.DEADLINE_EXCEEDED,
};

export function toGrpcError(error: unknown): Partial<ServiceError> {
  const e = ApiError.from(error);
  if (e.statusCode >= 500) console.error("[gRPC]", error);
  return {
    code: HTTP_TO_GRPC[e.statusCode] ?? status.INTERNAL,
    details: e.message,
    message: e.message,
  };
}

export function unaryHandler<TReq, TRes>(
  fn: (req: TReq) => Promise<TRes>
): handleUnaryCall<TReq, TRes> {
  return (call, callback) => {
    fn(call.request).then(
      (res) => callback(null, res),
      (err) => callback(toGrpcError(err))
    );
  };
}
