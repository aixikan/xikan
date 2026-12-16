/** 线上契约类型：字段与《接口契约-v0.1.0》一致，统一 snake_case。 */

import type {
  FeedbackType,
  Grade,
  LessonLevel,
  Membership,
  QueueOrder,
  RecordStatus,
  ScoreLevel,
  SessionStatus,
  TaskStatus,
  WordStatus,
} from './enums.js';

export interface ApiEnvelope<T> {
  code: number;
  message: string;
  data: T;
  request_id: string;
}

export interface Page<T> {
  items: T[];
  next_cursor: string | null;
}

export interface User {
  id: string;
  nickname: string;
  avatar_url: string | null;
  is_guest: boolean;
  level: 'beginner' | 'intermediate' | 'advanced';
  goal: 'exam' | 'career' | 'interest';
  accent: 'uk' | 'us';
  membership: Membership;
  streak_days: number;
  last_active_at: string;
  created_at: string;
  updated_at: string;
}

export interface WordSense {
  pos: string;
  meaning_cn: string;
  example_en: string;
  example_cn: string;
  example_audio_url?: string | null;
}

export interface Word {
  id: string;
  book_id: string;
  spelling: string;
  phonetic_uk: string | null;
  phonetic_us: string | null;
  audio_uk_url: string | null;
  audio_us_url: string | null;
  senses: WordSense[];
  collocations: string[];
  root_hint: string | null;
  tags: string[];
}

export interface WordProgress {
  user_id: string;
  word_id: string;
  status: WordStatus;
  familiarity: number;
  review_count: number;
  wrong_count: number;
  known_streak: number;
  last_result: Grade | null;
  next_review_at: string;
  last_reviewed_at: string | null;
}

export interface StudyPlan {
  id: string;
  user_id: string;
  word_book_id: string;
  goal: 'exam' | 'career' | 'interest';
  level: 'beginner' | 'intermediate' | 'advanced';
  daily_new: 20 | 40 | 60;
  daily_review: number;
  accent: 'uk' | 'us';
  remind_at: string;
  queue_order: QueueOrder;
  start_date: string;
  is_active: boolean;
}

export interface DailyTask {
  date: string;
  new_target: number;
  new_done: number;
  review_target: number;
  review_done: number;
  shadow_target: number;
  shadow_done: number;
  speaking_target: number;
  speaking_done: number;
  status: TaskStatus;
  minutes: number;
}

export interface Lesson {
  id: string;
  title: string;
  level: LessonLevel;
  topic: string | null;
  accent: 'uk' | 'us';
  sentence_count: number;
  duration_sec: number;
  cover_url: string | null;
  tags: string[];
  is_free: boolean;
}

export interface SentenceHint {
  type: 'liaison' | 'weak' | 'stress' | 'tone';
  start: number;
  end: number;
  tip: string;
}

export interface Sentence {
  id: string;
  lesson_id: string;
  order: number;
  text_en: string;
  text_cn: string | null;
  audio_url: string | null;
  duration_ms: number;
  hints: SentenceHint[];
}

export interface PhonemeIssue {
  phoneme: string;
  expected: string;
  actual: string;
  tip: string;
}

export interface WordScore {
  word: string;
  score: number;
  status: 'good' | 'fair' | 'poor' | 'missing';
  phoneme_issues: PhonemeIssue[];
}

export interface ShadowRecord {
  id: string;
  sentence_id: string;
  status: RecordStatus;
  duration_ms: number;
  score_total: number | null;
  accuracy: number | null;
  fluency: number | null;
  completeness: number | null;
  prosody: number | null;
  level: ScoreLevel | null;
  word_scores: WordScore[];
  suggestions: string[];
  audio_url: string | null;
  expires_at: string;
  retryable: boolean;
  created_at: string;
}

export interface SpeakingTurn {
  id: string;
  role: 'ai' | 'user';
  text: string;
  audio_url: string | null;
  feedback: { type: FeedbackType; content: string } | null;
  hint_level: 0 | 1 | 2 | 3;
  created_at: string;
}

export interface SpeakingSession {
  id: string;
  scenario_id: string;
  status: SessionStatus;
  turn_count: number;
  started_at: string | null;
  ended_at: string | null;
}

export interface SpeakingReport {
  session_id: string;
  status: 'reporting' | 'ready' | 'failed';
  total: number | null;
  goals: { text: string; done: boolean }[];
  highlights: string[];
  issues: { type: string; detail: string; example: string }[];
  recommend: { word_id: string; sentence_id: string }[];
  retryable: boolean;
}
