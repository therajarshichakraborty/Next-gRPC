import "server-only";
import { headers } from "next/headers";
import { redis } from "@/lib/redis";
import { ApiError } from "@/lib/http/api-error";

export interface RateLimitOptions {
  limit: number;
  window: number;
}

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}

const SCRIPT = `
local c = redis.call("INCR", KEYS[1])
if c == 1 then redis.call("EXPIRE", KEYS[1], ARGV[1]) end
return { c, redis.call("TTL", KEYS[1]) }
`;

export const RATE_LIMITS = {
  default: { limit: 60, window: 60 },
  strict: { limit: 10, window: 60 },
} satisfies Record<string, RateLimitOptions>;

export async function rateLimit(
  key: string,
  { limit, window }: RateLimitOptions = RATE_LIMITS.default
): Promise<RateLimitResult> {
  try {
    const [count, ttl] = (await redis.eval(SCRIPT, 1, `rl:${key}`, window)) as [number, number];
    return { success: count <= limit, limit, remaining: Math.max(0, limit - count), reset: ttl };
  } catch {
    return { success: true, limit, remaining: limit, reset: window };
  }
}

export async function getIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0].trim() ?? h.get("x-real-ip") ?? "anonymous";
}

export async function assertRateLimit(scope: string, opts?: RateLimitOptions) {
  const res = await rateLimit(`${scope}:${await getIp()}`, opts);
  if (!res.success) throw ApiError.tooManyRequests(`Too many requests, retry in ${res.reset}s`);
  return res;
}
