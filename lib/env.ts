import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  DATABASE_URL: z.url(),
  GRPC_URL: z.string().min(1).default("localhost:50051"),
  GRPC_PORT: z.coerce.number().int().positive().default(50051),
});

export type EnvVars = z.infer<typeof envSchema>;

/**
 * Typed, validated access to environment variables. Validation runs once, on
 * first access, and fails fast with a readable message.
 */
export class Env {
  private static cache?: EnvVars;

  private constructor() {}

  private static load(): EnvVars {
    if (Env.cache) return Env.cache;

    const parsed = envSchema.safeParse(process.env);
    if (!parsed.success) {
      const issues = parsed.error.issues
        .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
        .join("\n");
      throw new Error(`Invalid environment variables:\n${issues}`);
    }

    Env.cache = parsed.data;
    return Env.cache;
  }

  static get<K extends keyof EnvVars>(key: K): EnvVars[K] {
    return Env.load()[key];
  }

  static get all(): Readonly<EnvVars> {
    return Env.load();
  }

  static get nodeEnv() {
    return Env.get("NODE_ENV");
  }

  static get isProduction() {
    return Env.nodeEnv === "production";
  }

  static get isDevelopment() {
    return Env.nodeEnv === "development";
  }

  static get databaseUrl() {
    return Env.get("DATABASE_URL");
  }

  static get grpcUrl() {
    return Env.get("GRPC_URL");
  }

  static get grpcPort() {
    return Env.get("GRPC_PORT");
  }
}
