import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api/client.js';
import styles from './home-page.module.css';

interface HealthData {
  status: string;
  version: string;
  uptime_s: number;
}

const TABS = ['今日', '单词', '朗读', '口语', '我的'];

const PAGES = [
  'P00 启动引导',
  'P01 今日',
  'P02 计划设置',
  'P03 单词卡',
  'P04 单词详情',
  'P05 生词本',
  'P06 朗读列表',
  'P07 领读播放',
  'P08 跟读录音',
  'P09 评分报告',
  'P10 口语场景',
  'P11 口语对话',
  'P12 课后报告',
  'P13 我的',
  'P14 设置',
];

const STACK = [
  ['前端', 'React 18 + Vite + TanStack Query + Zustand'],
  ['后端', 'Node 22 + Fastify 5 + Zod（模块化单体）'],
  ['数据', 'SQLite(WAL) + Kysely + 纯 SQL 迁移'],
  ['AI', '评分 / TTS / 对话 / 审核 Provider（mock 优先）'],
  ['部署', 'Docker Compose + Nginx + GitHub Actions'],
];

const MILESTONES = [
  ['M0', '骨架与工程规范', true],
  ['M1', '账号 · 计划 · 今日', false],
  ['M2', '背单词与 SRS', false],
  ['M3', '领读 · 跟读评分', false],
  ['M4', '口语与报告', false],
  ['M5', '我的 · 离线 · 上线', false],
] as const;

export function HomePage() {
  const health = useQuery({
    queryKey: ['health'],
    queryFn: () => api.get<HealthData>('/health'),
    retry: false,
  });

  const statusText = health.isPending
    ? '检查中'
    : health.isSuccess
      ? `API 已连接 · ${health.data.version}`
      : 'API 未启动（npm run dev:api）';

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.logo}>喜</div>
        <div>
          <h1 className={styles.title}>喜看英语</h1>
          <p className={styles.subtitle}>以「说出口」为终点的英语练习 App · v0.1.0</p>
        </div>
      </header>

      <section className={styles.statusRow}>
        <span
          className={`${styles.pill} ${health.isSuccess ? styles.pillOk : styles.pillMuted}`}
          aria-live="polite"
        >
          {statusText}
        </span>
        <span className={styles.pillMuted}>架构骨架 · M0</span>
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>技术栈</h2>
        <dl className={styles.stackList}>
          {STACK.map(([label, value]) => (
            <div key={label} className={styles.stackRow}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>信息架构</h2>
        <div className={styles.tabs}>
          {TABS.map((tab) => (
            <span key={tab} className={styles.tab}>
              {tab}
            </span>
          ))}
        </div>
        <ul className={styles.pageList}>
          {PAGES.map((page) => (
            <li key={page}>{page}</li>
          ))}
        </ul>
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>实施切片</h2>
        <ol className={styles.milestones}>
          {MILESTONES.map(([id, name, done]) => (
            <li key={id} className={done ? styles.milestoneDone : undefined}>
              <span className={styles.milestoneId}>{id}</span>
              <span>{name}</span>
              <span className={styles.milestoneState}>{done ? '已完成' : '待开始'}</span>
            </li>
          ))}
        </ol>
      </section>

      <footer className={styles.footer}>
        文档：docs/架构设计-喜看英语-v0.1.0.md · docs/接口契约-喜看英语-v0.1.0.md · docs/ADR-喜看英语-v0.1.0.md
      </footer>
    </main>
  );
}
