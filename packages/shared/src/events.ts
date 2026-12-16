/** 埋点事件名与参数：与 PRD §9 一致，禁止在页面里手写事件字符串。 */

export const EVENT_NAMES = [
  'app_launch',
  'onboarding_complete',
  'word_card_view',
  'word_grade',
  'study_session_end',
  'lesson_play',
  'shadow_start',
  'shadow_result',
  'shadow_retry',
  'speaking_start',
  'speaking_turn',
  'speaking_end',
  'paywall_view',
  'paywall_click',
] as const;

export type EventName = (typeof EVENT_NAMES)[number];

export interface EventPropsMap {
  app_launch: { source: string; is_guest: boolean; app_version: string };
  onboarding_complete: { goal: string; level: string; daily_new: number; accent: string };
  word_card_view: { word_id: string; book_id: string; index: number };
  word_grade: {
    word_id: string;
    grade: string;
    flipped: boolean;
    elapsed_ms: number;
    queue_type: string;
  };
  study_session_end: {
    new_count: number;
    review_count: number;
    accuracy: number;
    duration_ms: number;
  };
  lesson_play: { lesson_id: string; speed: number; is_continuous: boolean };
  shadow_start: { sentence_id: string; source: string };
  shadow_result: {
    sentence_id: string;
    score_total: number;
    accuracy: number;
    fluency: number;
    completeness: number;
    prosody: number;
    duration_ms: number;
    retry_count: number;
  };
  shadow_retry: { reason: string };
  speaking_start: { scenario_id: string };
  speaking_turn: {
    scenario_id: string;
    turn_index: number;
    hint_level: number;
    used_text_input: boolean;
  };
  speaking_end: { scenario_id: string; turn_count: number; report_score: number };
  paywall_view: { source: string; quota_type: string };
  paywall_click: { source: string; quota_type: string };
}
