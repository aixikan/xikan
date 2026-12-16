import { z } from 'zod';

const DEV_SECRET = 'dev-only-secret-change-me-please-32chars';

const configSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  APP_VERSION: z.string().default('0.1.0'),
  PORT: z.coerce.number().int().min(1).max(65535).default(8080),
  PUBLIC_BASE_URL: z.string().url().default('http://localhost:8080'),
  DATABASE_PATH: z.string().min(1).default('./data/xikan.db'),
  UPLOAD_DIR: z.string().min(1).default('./data/uploads'),
  MIGRATIONS_DIR: z.string().min(1).default('./apps/api/src/db/migrations'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET 至少 32 个字符').default(DEV_SECRET),
  GUEST_TOKEN_TTL_DAYS: z.coerce.number().int().min(1).max(365).default(30),
  CORS_ORIGINS: z.string().default('http://localhost:5173'),
  AI_MODE: z.enum(['mock', 'live']).default('mock'),
  AUDIO_RETENTION_DAYS: z.coerce.number().int().min(1).max(30).default(7),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  RATE_LIMIT_ENABLED: z
    .enum(['true', 'false'])
    .default('true')
    .transform((value) => value === 'true'),
});

export type AppConfig = z.infer<typeof configSchema>;

/**
 * 配置只解析一次；缺项/非法值直接抛错，由进程入口打印并退出，绝不允许静默兜底。
 */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = configSchema.safeParse(env);
  if (!parsed.success) {
    const detail = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`)
      .join('; ');
    throw new Error(`环境变量校验失败 → ${detail}`);
  }

  if (parsed.data.NODE_ENV === 'production' && parsed.data.JWT_SECRET === DEV_SECRET) {
    throw new Error('生产环境必须通过 JWT_SECRET 注入 >=32 字符的随机密钥');
  }

  return parsed.data;
}
