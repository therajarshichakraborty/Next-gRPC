import "server-only";
import { credentials, type Client, type ServiceError } from "@grpc/grpc-js";
import { ApiError } from "@/lib/http/api-error";
import { Env } from "@/lib/env";

type ClientCtor<T extends Client> = new (
  address: string,
  creds: ReturnType<typeof credentials.createInsecure>
) => T;
type Callback<T> = (err: ServiceError | null, res: T) => void;

const cache = ((globalThis as { __grpc?: Map<string, Client> }).__grpc ??= new Map());

export function getClient<T extends Client>(key: string, Ctor: ClientCtor<T>): T {
  if (!cache.has(key)) cache.set(key, new Ctor(Env.grpcUrl, credentials.createInsecure()));
  return cache.get(key) as T;
}

export function unary<T>(call: (cb: Callback<T>) => unknown): Promise<T> {
  return new Promise((resolve, reject) =>
    call((err, res) => (err ? reject(ApiError.fromGrpc(err)) : resolve(res)))
  );
}
