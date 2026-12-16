# 喜看英语 XiKan

以「说出口」为终点的英语练习 App：单词进入句子、被听到、被跟读、被评分、被用进对话。每日 15 分钟闭环 —— 背单词（SRS）→ 领读 → 跟读评分 → AI 口语 → 报告复盘。

> 当前版本 **v0.1.0（架构与工程骨架）**。产品契约见 `docs/`，可运行代码为 M0 骨架：前后端可启动、健康检查可用、数据库迁移就绪、SRS 纯函数有单测。

## 快速开始

环境要求：Node.js ≥ 22、npm ≥ 10。

```bash
npm install
cp .env.example .env
npm run db:migrate          # 建库（SQLite，默认 ./data/xikan.db）
npm run dev                 # 同时启动 API(8080) 与 Web(5173)
```

- Web：http://localhost:5173
- API 健康检查：http://localhost:8080/v1/health
- 依赖就绪检查：http://localhost:8080/v1/ready

单独启动：

```bash
npm run dev:api
npm run dev:web
```

校验（与 CI 一致）：

```bash
npm run typecheck
npm test
npm run build
```

## 文档索引

| 文档 | 内容 |
| --- | --- |
| [架构设计 v0.1.0](docs/架构设计-喜看英语-v0.1.0.md) | 技术选型与取舍、整体架构、模块边界、目录约定、数据模型、离线策略、部署上线、实施建议 |
| [接口契约 v0.1.0](docs/接口契约-喜看英语-v0.1.0.md) | 端点与请求/响应、错误码、状态机、DDL |
| [ADR v0.1.0](docs/ADR-喜看英语-v0.1.0.md) | 12 条架构决策记录（含复核触发条件） |
| [CHANGELOG](CHANGELOG.md) | 版本变更与归档记录 |

产品侧输入：PRD、页面清单与接口、原型（`v0.1.0`，由产品原型师维护）。

## 技术栈

| 层 | 选型 |
| --- | --- |
| 前端 | React 18 + TypeScript + Vite + React Router + TanStack Query + Zustand + CSS Modules |
| 后端 | Node.js 22 + Fastify 5 + Zod + Pino（模块化单体） |
| 数据 | SQLite（WAL）+ Kysely + 纯 SQL 迁移 |
| AI 能力 | 评分 / TTS / 对话 / 审核四类 Provider，`AI_MODE=mock` 无需任何密钥即可跑通全链路 |
| 部署 | Docker Compose（api + web/Nginx + 数据卷）、GitHub Actions |

## 目录结构

```
apps/api                 # Fastify API（routes → services → repositories）
apps/web                 # React SPA（app / pages / features / components / lib / styles）
packages/shared          # 契约类型、枚举、错误码、埋点常量、SRS 纯函数（前后端复用）
deploy                   # Dockerfile 与 Nginx 配置
docs                     # 架构、契约、ADR（文件名带版本号）
```

## 环境变量

全量清单见 `.env.example`。生产必填：`JWT_SECRET`（≥32 字符）、`PUBLIC_BASE_URL`；使用真实 AI 能力时再补 `AZURE_SPEECH_*` 或 `LLM_*`，并把 `AI_MODE` 切为 `live`。

## 部署

```bash
cp .env.example .env        # 填入生产配置
docker compose build
docker compose run --rm api npm run db:migrate:prod
docker compose up -d
curl -fsS http://127.0.0.1:8080/v1/health
```

上线/回滚/备份/监控细则见架构文档 §11。

## 里程碑

| 切片 | 内容 | 状态 |
| --- | --- | --- |
| M0 | 工程骨架、配置、迁移、健康检查、CI | 已完成 |
| M1 | 账号（游客）、计划、今日、Shell | 待开始 |
| M2 | 背单词、SRS、词包、生词本、离线补传 | 待开始 |
| M3 | 领读播放、跟读录音、评分任务与报告 | 待开始 |
| M4 | 口语会话、三级提示、课后报告、额度 | 待开始 |
| M5 | 我的/热力图、设置、离线打磨、E2E、上线 | 待开始 |

## 工程约定

- 分层单向依赖：`routes → services → repositories → db/providers`；`packages/shared` 为纯函数与契约，禁止依赖 Node/浏览器 API。
- 线上 JSON、数据库列、共享类型统一 `snake_case`；枚举与错误码只在 `packages/shared` 定义。
- 文档与契约变更必须升版本并在 PR 标注「契约变更」；旧版本文件不覆盖。
- 提交前跑通 `npm run typecheck && npm test && npm run build`。
