import { access, mkdir } from 'node:fs/promises';
import { constants } from 'node:fs';
import type { FastifyInstance } from 'fastify';
import type { AppConfig } from '../config.js';
import type { Db } from '../db/index.js';

interface HealthRouteOptions {
  db: Db;
  config: AppConfig;
}

async function checkStorage(dir: string): Promise<boolean> {
  try {
    await mkdir(dir, { recursive: true });
    await access(dir, constants.W_OK);
    return true;
  } catch {
    return false;
  }
}

export async function healthRoutes(
  app: FastifyInstance,
  options: HealthRouteOptions,
): Promise<void> {
  const { db, config } = options;

  app.get('/health', async (request) => ({
    code: 0,
    message: 'ok',
    data: {
      status: 'ok',
      version: config.APP_VERSION,
      uptime_s: Math.round(process.uptime()),
    },
    request_id: request.id,
  }));

  app.get('/ready', async (request, reply) => {
    let dbOk = true;
    try {
      db.prepare('SELECT 1 AS ok').get();
    } catch {
      dbOk = false;
    }
    const storageOk = await checkStorage(config.UPLOAD_DIR);
    const ready = dbOk && storageOk;

    reply.status(ready ? 200 : 503);
    return {
      code: ready ? 0 : 5001,
      message: ready ? 'ok' : '依赖未就绪',
      data: {
        status: ready ? 'ok' : 'degraded',
        checks: {
          db: dbOk,
          storage: storageOk,
          providers: { mode: config.AI_MODE },
        },
      },
      request_id: request.id,
    };
  });
}
