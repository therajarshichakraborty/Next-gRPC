import "server-only";
import { credentials, type ServiceError } from "@grpc/grpc-js";
import {
  UserServiceClient,
  type CreateUserRequest,
  type GetUserRequest,
  type ListUsersRequest,
  type User,
  type ListUsersResponse,
} from "@/generated/proto/user";
import { ApiError } from "@/lib/api-error";
import { Env } from "@/lib/env";

type UnaryCall<TReq, TRes> = (
  req: TReq,
  callback: (err: ServiceError | null, res: TRes) => void
) => unknown;

/** Promise-based wrapper around the generated UserService gRPC client. */
export class UserGrpcService {
  constructor(private readonly client: UserServiceClient) {}

  /** Turns a callback-style unary call into a promise; maps errors to ApiError. */
  private call<TReq, TRes>(method: UnaryCall<TReq, TRes>, req: TReq): Promise<TRes> {
    return new Promise<TRes>((resolve, reject) => {
      method.call(this.client, req, (err, res) =>
        err ? reject(ApiError.fromGrpc(err)) : resolve(res)
      );
    });
  }

  create(req: CreateUserRequest): Promise<User> {
    return this.call(this.client.createUser, req);
  }

  get(req: GetUserRequest): Promise<User> {
    return this.call(this.client.getUser, req);
  }

  list(req: ListUsersRequest): Promise<ListUsersResponse> {
    return this.call(this.client.listUsers, req);
  }
}

/**
 * Singleton holder for gRPC clients. Cached on `globalThis` so dev hot reloads
 * don't open a new connection every time.
 */
export class GrpcClient {
  private static readonly globalRef = globalThis as unknown as { __grpcClient?: GrpcClient };

  public readonly users: UserGrpcService;
  private readonly userClient: UserServiceClient;

  private constructor(address: string) {
    this.userClient = new UserServiceClient(address, credentials.createInsecure());
    this.users = new UserGrpcService(this.userClient);
  }

  static getInstance(): GrpcClient {
    GrpcClient.globalRef.__grpcClient ??= new GrpcClient(Env.grpcUrl);
    return GrpcClient.globalRef.__grpcClient;
  }

  close() {
    this.userClient.close();
    GrpcClient.globalRef.__grpcClient = undefined;
  }
}

export const grpc = GrpcClient.getInstance();

/** Kept for backwards compatibility with existing imports. */
export const users = grpc.users;
