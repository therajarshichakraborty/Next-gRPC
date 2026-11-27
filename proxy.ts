import { NextResponse, type NextRequest } from "next/server";
import { rateLimit, RATE_LIMITS } from "@/lib/rate-limit";

export async function proxy(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "anonymous";
  const res = await rateLimit(`api:${ip}`, RATE_LIMITS.default);
  const headers = {
    "X-RateLimit-Limit": String(res.limit),
    "X-RateLimit-Remaining": String(res.remaining),
    "X-RateLimit-Reset": String(res.reset),
  };
  if (!res.success) {
    return NextResponse.json(
      { success: false, statusCode: 429, code: "TOO_MANY_REQUESTS", message: "Too many requests" },
      { status: 429, headers: { ...headers, "Retry-After": String(res.reset) } }
    );
  }
  return NextResponse.next({ headers });
}

export const config = { matcher: "/api/:path*" };
