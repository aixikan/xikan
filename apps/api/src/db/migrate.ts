import 'dotenv/config';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { loadConfig } from '../config.js';
import { openDatabase } from './index.js';

/**
 * 纯 SQL 迁移器：按文件名排序执行未应用的迁移，单文件内事务，可重复执行。
 * 迁移只允许「向前兼容」变更（新增表/列/索引），保证镜像回滚无需降级脚本。
 */
function migrate(): void {
  const config = loadConfig();
  const db = openDatabase(config.DATABASE_PATH);

  db.exec(
    'CREATE TABLE IF NOT EXISTS schema_migrations (version TEXT PRIMARY KEY, applied_at TEXT NOT NULL)',
  );

  const files = readdirSync(config.MIGRATIONS_DIR)
    .filter((file) => file.endsWith('.sql'))
    .sort();

  const appliedRows = db.prepare('SELECT version FROM schema_migrations').all() as {
    version: string;
  }[];
  const applied = new Set(appliedRows.map((row) => row.version));

  for (const file of files) {
    if (applied.has(file)) {
      console.log(`[migrate] skip ${file}`);
      continue;
    }
    const sql = readFileSync(join(config.MIGRATIONS_DIR, file), 'utf8');
    const run = db.transaction(() => {
      db.exec(sql);
      db.prepare('INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)').run(
        file,
        new Date().toISOString(),
      );
    });
    run();
    console.log(`[migrate] applied ${file}`);
  }

  db.close();
  console.log(`[migrate] done, ${files.length} file(s) checked`);
}

migrate();
