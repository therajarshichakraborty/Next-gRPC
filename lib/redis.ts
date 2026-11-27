import "server-only";
import Redis from "ioredis";
import { Env } from "@/lib/env";

const g = globalThis as { __redis?: Redis };

export const redis = (g.__redis ??= new Redis(Env.redisUrl, { maxRetriesPerRequest: 2 }));
