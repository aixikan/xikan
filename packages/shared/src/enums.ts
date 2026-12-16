/** 全局枚举：与《页面清单与接口-v0.1.0》第 3 章逐字一致，禁止在业务代码里手写字符串。 */

export const WORD_STATUSES = ['new', 'learning', 'reviewing', 'mastered'] as const;
export type WordStatus = (typeof WORD_STATUSES)[number];

export const GRADES = ['known', 'vague', 'unknown'] as const;
export type Grade = (typeof GRADES)[number];

export const SCORE_LEVELS = ['excellent', 'good', 'keep_going'] as const;
export type ScoreLevel = (typeof SCORE_LEVELS)[number];

export const LESSON_LEVELS = ['starter', 'intermediate', 'advanced'] as const;
export type LessonLevel = (typeof LESSON_LEVELS)[number];

export const SCENARIO_LEVELS = ['starter', 'intermediate', 'free'] as const;
export type ScenarioLevel = (typeof SCENARIO_LEVELS)[number];

export const SESSION_STATUSES = [
  'not_started',
  'in_progress',
  'finishing',
  'reporting',
  'finished',
  'interrupted',
] as const;
export type SessionStatus = (typeof SESSION_STATUSES)[number];

export const TASK_STATUSES = ['pending', 'in_progress', 'completed', 'partial'] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const MEMBERSHIPS = ['free', 'trial', 'pro', 'expired'] as const;
export type Membership = (typeof MEMBERSHIPS)[number];

export const FEEDBACK_TYPES = ['pronunciation', 'grammar', 'vocab'] as const;
export type FeedbackType = (typeof FEEDBACK_TYPES)[number];

export const RECORD_STATUSES = [
  'pending',
  'scoring',
  'scored',
  'failed',
] as const;
export type RecordStatus = (typeof RECORD_STATUSES)[number];

export const QUEUE_ORDERS = ['review_first', 'new_first'] as const;
export type QueueOrder = (typeof QUEUE_ORDERS)[number];

export const SCORE_LEVEL_THRESHOLDS = { excellent: 85, good: 70 } as const;

export function toScoreLevel(total: number): ScoreLevel {
  if (total >= SCORE_LEVEL_THRESHOLDS.excellent) return 'excellent';
  if (total >= SCORE_LEVEL_THRESHOLDS.good) return 'good';
  return 'keep_going';
}
