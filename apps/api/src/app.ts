import Fastify, { type FastifyError, type FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import type { AppConfig } from './config.js';
import { openDatabase, type Db } from './db/index.js';
import { healthRoutes } from './routes/health.js';

export interface BuildAppOptions {
  config: AppConfig;
  db?: Db;
}

/**
 * 组装 Fastify 实例（可被 inject 测试直接调用，无需监听端口）。
 * 分层纪律：routes 只做入参校验与协议转换，业务规则在 services（M1 起逐步落地）。
 */
export async function buildApp(options: BuildAppOptions): Promise<FastifyInstance> {
  const { config } = options;
  const db = options.db ?? openDatabase(config.DATABASE_PATH);

  const app = Fastify({
    logger: { level: config.LOG_LEVEL },
    bodyLimit: 5 * 1024 * 1024,
  });

  await app.register(cors, {
    origin: config.CORS_ORIGINS.split(',').map((origin) => origin.trim()),
  });

  app.setErrorHandler<FastifyError>((error, request, reply) => {
    request.log.error({ err: error }, 'unhandled_error');
    const status = error.statusCode ?? 500;
    const code = status >= 400 && status < 500 ? 1001 : 5001;
    reply.status(status >= 400 && status < 500 ? status : 500).send({
      code,
      message: code === 1001 ? error.message : '服务暂时不可用，请稍后重试',
      data: null,
      request_id: request.id,
    });
  });

  app.setNotFoundHandler((request, reply) => {
    reply.status(404).send({
      code: 1004,
      message: '内容不存在',
      data: null,
      request_id: request.id,
    });
  });

  await app.register(
    async (instance) => {
      await healthRoutes(instance, { db, config });
    },
    { prefix: '/v1' },
  );

  app.addHook('onClose', async () => {
    db.close();
  });

  return app;
}
