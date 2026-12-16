/**
 * SRS 调度纯函数：服务端权威推进，同时被前端离线 outbox 与单元测试复用。
 * 规则来源：PRD v0.1.0 §4.1 / §7.1。禁止在此文件引入 IO、Node 或浏览器 API。
 */

import type { Grade, WordStatus } from './enums.js';

export interface SrsConfig {
  /** familiarity 上限（PRD：5） */
  max_familiarity: number;
  /** f >= 3 时按 familiarity 档位取间隔（PRD：7/14/30 天） */
  interval_ladder_days: readonly number[];
  /** 「模糊」的复习间隔（PRD：+1 天） */
  vague_delay_days: number;
  /** 「不认识」的当日重排间隔（PRD：+10 分钟） */
  unknown_delay_minutes: number;
  /** 连续「认识」次数达标值（PRD：3 次） */
  mastered_known_streak: number;
  /** 进入 reviewing 所需的 familiarity（PRD：>= 2） */
  reviewing_familiarity: number;
  /** learning 阶段「认识」的默认间隔（天） */
  default_interval_days: number;
}

export const DEFAULT_SRS_CONFIG: SrsConfig = {
  max_familiarity: 5,
  interval_ladder_days: [7, 14, 30],
  vague_delay_days: 1,
  unknown_delay_minutes: 10,
  mastered_known_streak: 3,
  reviewing_familiarity: 2,
  default_interval_days: 1,
};

export interface WordProgressState {
  status: WordStatus;
  familiarity: number;
  review_count: number;
  wrong_count: number;
  known_streak: number;
  last_result: Grade | null;
  next_review_at: string;
  last_reviewed_at: string | null;
}

export interface SrsOutcome {
  progress: WordProgressState;
  /** 本组队列重排次数：不认识 2 次、模糊 1 次、认识 0 次（PRD §4.1） */
  requeue_times: number;
  /** 本次调度间隔（天）；「不认识」为 0（按分钟计） */
  interval_days: number;
}

const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;

function addDays(from: Date, days: number): Date {
  return new Date(from.getTime() + days * DAY_MS);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function pickLadderDays(familiarity: number, config: SrsConfig): number {
  const ladder = config.interval_ladder_days;
  if (ladder.length === 0) return config.default_interval_days;
  const index = clamp(familiarity - 3, 0, ladder.length - 1);
  return ladder[index] ?? config.default_interval_days;
}

/**
 * 纯函数、确定性：相同输入必定得到相同输出，可安全用于离线复算与服务端权威计算。
 */
export function applyGrade(
  prev: WordProgressState,
  grade: Grade,
  now: Date = new Date(),
  config: SrsConfig = DEFAULT_SRS_CONFIG,
): SrsOutcome {
  const nowMs = now.getTime();
  const prevDueMs = Date.parse(prev.next_review_at);
  const isNew = prev.status === 'new';
  const isOnTime = isNew || Number.isNaN(prevDueMs) || nowMs >= prevDueMs;

  let familiarity = prev.familiarity;
  let knownStreak = prev.known_streak;
  let wrongCount = prev.wrong_count;
  let requeueTimes = 0;
  let intervalDays = config.default_interval_days;
  let nextReview: Date;

  if (grade === 'known') {
    familiarity = clamp(familiarity + 1, 0, config.max_familiarity);
    knownStreak = isOnTime ? knownStreak + 1 : 1;
    intervalDays =
      familiarity >= 3 ? pickLadderDays(familiarity, config) : config.default_interval_days;
    nextReview = addDays(now, intervalDays);
  } else if (grade === 'vague') {
    knownStreak = 0;
    intervalDays = config.vague_delay_days;
    requeueTimes = 1;
    nextReview = addDays(now, config.vague_delay_days);
  } else {
    familiarity = clamp(familiarity - 1, 0, config.max_familiarity);
    knownStreak = 0;
    wrongCount += 1;
    requeueTimes = 2;
    intervalDays = 0;
    nextReview = new Date(nowMs + config.unknown_delay_minutes * MINUTE_MS);
  }

  const reviewCount = prev.review_count + (isNew ? 0 : 1);

  let status: WordStatus;
  if (grade === 'unknown') {
    status = prev.status === 'new' ? 'learning' : prev.status === 'mastered' ? 'reviewing' : prev.status;
  } else if (prev.status === 'mastered') {
    status = 'mastered';
  } else if (
    (prev.status === 'reviewing' || prev.status === 'learning') &&
    knownStreak >= config.mastered_known_streak &&
    familiarity >= config.reviewing_familiarity
  ) {
    status = 'mastered';
  } else if (reviewCount >= 1 && familiarity >= config.reviewing_familiarity) {
    status = 'reviewing';
  } else {
    status = 'learning';
  }

  return {
    progress: {
      status,
      familiarity,
      review_count: reviewCount,
      wrong_count: wrongCount,
      known_streak: knownStreak,
      last_result: grade,
      next_review_at: nextReview.toISOString(),
      last_reviewed_at: now.toISOString(),
    },
    requeue_times: requeueTimes,
    interval_days: intervalDays,
  };
}

/** 初始进度：新词首次进入队列。 */
export function initialProgress(now: Date = new Date()): WordProgressState {
  return {
    status: 'new',
    familiarity: 0,
    review_count: 0,
    wrong_count: 0,
    known_streak: 0,
    last_result: null,
    next_review_at: now.toISOString(),
    last_reviewed_at: null,
  };
}
