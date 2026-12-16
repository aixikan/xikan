# CHANGELOG

本文件记录喜看英语（xikan）的版本变更。文档与代码版本号保持一致；旧版本文件保留不覆盖。

## v0.1.0 · 2026-12-16 · 架构设计与工程骨架

### 新增

- **架构设计** `docs/架构设计-喜看英语-v0.1.0.md`
  - 技术选型与 12 项关键取舍（端形态、前端框架、后端框架、数据库、任务队列、API 风格、AI Provider、字段命名、内容存储、推送、部署、游客合并）
  - 整体架构（运行时拓扑、分层依赖、三条关键链路时序）与模块边界（后端 10 个模块、前端 5 层）
  - 目录结构、命名规范、数据模型与不变量、SRS 规则可执行定义
  - 离线与同步策略、非功能设计（性能预算、降级、安全合规、可访问性）
  - 环境变量清单、Docker Compose 部署与上线/回滚/备份/监控、5 个实施切片与 DoD
- **接口契约** `docs/接口契约-喜看英语-v0.1.0.md`
  - 统一响应信封、15 个错误码、幂等与分页约定、状态机
  - 鉴权/用户/计划/单词/生词本/朗读/跟读/口语/埋点/运维共 30+ 端点
  - 评分结果结构、评分权重与等级规则
  - 完整 SQLite DDL（21 张表）与索引
- **ADR** `docs/ADR-喜看英语-v0.1.0.md`：ADR-0001 ~ ADR-0012

### 工程骨架（M0）

- npm workspaces：`apps/api`、`apps/web`、`packages/shared`
- API：Fastify 5 + Zod 配置校验 + 统一错误信封 + `/v1/health`、`/v1/ready`、Pino 日志、优雅退出
- Web：React 18 + Vite + Router + TanStack Query + 设计 token（对齐原型配色），首页展示架构状态与 API 连通性
- 数据：`001_init.sql` 迁移 + 迁移器（可重复执行）
- 共享包：枚举、契约类型、错误码（含 `action`）、埋点常量、SRS 纯函数 `applyGrade` 与 9 条单测
- 部署与 CI：`deploy/Dockerfile.api`、`deploy/Dockerfile.web`、`deploy/nginx.conf`、`docker-compose.yml`、GitHub Actions（typecheck / test / build）

### 已知边界

- `/v1/ready` 目前校验数据库与存储，未包含外部 Provider 连通性（M3 接入 live 时补）
- 业务端点尚未实现，M1 起按切片落地
- `FREE_QUOTA_JSON`、`SRS_CONFIG` 已在文档与 `.env.example` 登记，实际解析在 M2/M4 接入
- 原型 `水果清单.txt` 为仓库历史占位文件，未纳入构建

### 待确认

- D1 端形态（Web/PWA 先行）、D2 AI 供应商与预算、D3 登录优先级、D4 用户时区与跨日口径、D5 录音可用于模型改进、D6 内容版权、D7 是否需要运营后台，详见架构文档 §14。
