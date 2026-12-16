import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { loadConfig } from './config.js';

const workDir = mkdtempSync(join(tmpdir(), 'xikan-api-'));

const config = loadConfig({
  NODE_ENV: 'test',
  DATABASE_PATH: join(workDir, 'test.db'),
  UPLOAD_DIR: join(workDir, 'uploads'),
  LOG_LEVEL: 'silent',
});

const app = await buildApp({ config });

afterAll(async () => {
  await app.close();
});

describe('健康检查与统一信封', () => {
  it('GET /v1/health 返回 code=0 与 request_id', async () => {
    const response = await app.inject({ method: 'GET', url: '/v1/health' });
    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body.code).toBe(0);
    expect(body.data.status).toBe('ok');
    expect(body.data.version).toBe('0.1.0');
    expect(typeof body.request_id).toBe('string');
  });

  it('GET /v1/ready 检查数据库与存储', async () => {
    const response = await app.inject({ method: 'GET', url: '/v1/ready' });
    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body.data.checks.db).toBe(true);
    expect(body.data.checks.storage).toBe(true);
  });

  it('未知路径返回 1004 信封而不是裸 404', async () => {
    const response = await app.inject({ method: 'GET', url: '/v1/not-exist' });
    expect(response.statusCode).toBe(404);
    const body = response.json();
    expect(body.code).toBe(1004);
    expect(body.data).toBeNull();
  });

  it('生产环境缺少 JWT_SECRET 时拒绝启动', () => {
    expect(() =>
      loadConfig({
        NODE_ENV: 'production',
        JWT_SECRET: 'dev-only-secret-change-me-please-32chars',
      }),
    ).toThrowError(/JWT_SECRET/);
  });
});
