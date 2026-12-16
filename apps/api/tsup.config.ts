import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/server.ts', 'src/db/migrate.ts'],
  format: ['esm'],
  target: 'node22',
  outDir: 'dist',
  clean: true,
  sourcemap: true,
  // workspace 包是 TS 源码，必须一起打包，不能当外部依赖
  noExternal: ['@xikan/shared'],
});
