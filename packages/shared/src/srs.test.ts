import { describe, expect, it } from 'vitest';
import { applyGrade, DEFAULT_SRS_CONFIG, initialProgress, type WordProgressState } from './srs.js';

const NOW = new Date('2026-12-16T12:00:00Z');
const NOW_ISO = NOW.toISOString();

function progress(overrides: Partial<WordProgressState> = {}): WordProgressState {
  return { ...initialProgress(NOW), ...overrides };
}

describe('applyGrade · 三档自评与 SRS 阶梯', () => {
  it('新词首次「认识」：进入 learning，familiarity +1，次日复习', () => {
    const result = applyGrade(progress(), 'known', NOW);
    expect(result.progress.status).toBe('learning');
    expect(result.progress.familiarity).toBe(1);
    expect(result.progress.review_count).toBe(0);
    expect(result.requeue_times).toBe(0);
    expect(result.interval_days).toBe(1);
    expect(result.progress.next_review_at).toBe('2026-12-17T12:00:00.000Z');
  });

  it('「模糊」：familiarity 不变，+1 天，本组重排 1 次', () => {
    const prev = progress({ status: 'learning', familiarity: 2, next_review_at: NOW_ISO });
    const result = applyGrade(prev, 'vague', NOW);
    expect(result.progress.familiarity).toBe(2);
    expect(result.progress.known_streak).toBe(0);
    expect(result.requeue_times).toBe(1);
    expect(result.progress.next_review_at).toBe('2026-12-17T12:00:00.000Z');
  });

  it('「不认识」：familiarity -1，当日 +10 分钟，本组重排 2 次', () => {
    const prev = progress({ status: 'reviewing', familiarity: 2, review_count: 3, next_review_at: NOW_ISO });
    const result = applyGrade(prev, 'unknown', NOW);
    expect(result.progress.familiarity).toBe(1);
    expect(result.progress.wrong_count).toBe(1);
    expect(result.requeue_times).toBe(2);
    expect(result.interval_days).toBe(0);
    expect(result.progress.next_review_at).toBe('2026-12-16T12:10:00.000Z');
    expect(result.progress.status).toBe('reviewing');
  });

  it('已掌握的词「不认识」回退到 reviewing', () => {
    const prev = progress({ status: 'mastered', familiarity: 5, next_review_at: NOW_ISO });
    const result = applyGrade(prev, 'unknown', NOW);
    expect(result.progress.status).toBe('reviewing');
  });

  it('familiarity 在 0 与 5 处正确夹紧', () => {
    const atZero = applyGrade(progress({ status: 'learning', familiarity: 0 }), 'unknown', NOW);
    expect(atZero.progress.familiarity).toBe(0);

    const atMax = applyGrade(
      progress({ status: 'reviewing', familiarity: 5, next_review_at: NOW_ISO }),
      'known',
      NOW,
    );
    expect(atMax.progress.familiarity).toBe(5);
  });

  it('f=3 起按 7/14/30 天阶梯排期', () => {
    const f3 = applyGrade(progress({ status: 'reviewing', familiarity: 2, review_count: 1 }), 'known', NOW);
    expect(f3.progress.familiarity).toBe(3);
    expect(f3.interval_days).toBe(7);

    const f4 = applyGrade(
      progress({ status: 'reviewing', familiarity: 3, review_count: 2, next_review_at: NOW_ISO }),
      'known',
      NOW,
    );
    expect(f4.progress.familiarity).toBe(4);
    expect(f4.interval_days).toBe(14);

    const f5 = applyGrade(
      progress({ status: 'reviewing', familiarity: 4, review_count: 3, next_review_at: NOW_ISO }),
      'known',
      NOW,
    );
    expect(f5.progress.familiarity).toBe(5);
    expect(f5.interval_days).toBe(30);
  });

  it('连续 3 次按时「认识」后置为 mastered', () => {
    let state = progress();
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const due = new Date(state.next_review_at);
      state = applyGrade(state, 'known', due).progress;
    }
    expect(state.status).toBe('mastered');
    expect(state.familiarity).toBe(3);
    expect(state.known_streak).toBe(3);
  });

  it('未到期就复习会打断连续计数（间隔达标才计入）', () => {
    const early = new Date('2026-12-16T12:00:00Z');
    const prev = progress({
      status: 'reviewing',
      familiarity: 3,
      review_count: 4,
      known_streak: 2,
      next_review_at: '2026-12-23T12:00:00.000Z',
    });
    const result = applyGrade(prev, 'known', early);
    expect(result.progress.known_streak).toBe(1);
    expect(result.progress.status).not.toBe('mastered');
  });

  it('相同输入产生相同输出（离线复算与服务端一致）', () => {
    const prev = progress({ status: 'learning', familiarity: 1, review_count: 1, next_review_at: NOW_ISO });
    expect(applyGrade(prev, 'known', NOW)).toEqual(applyGrade(prev, 'known', NOW));
    expect(DEFAULT_SRS_CONFIG.interval_ladder_days).toEqual([7, 14, 30]);
  });
});
