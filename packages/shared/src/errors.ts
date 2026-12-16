/** 错误码：与《接口契约-v0.1.0》§1.3 对齐；前端据 action 决定交互，不写裸 code 分支。 */

export type ErrorAction =
  | 'block'
  | 'relogin'
  | 'paywall'
  | 'retry'
  | 'later'
  | 'rerecord'
  | 'switch_topic'
  | 'home';

export interface ErrorCodeMeta {
  http: number;
  action: ErrorAction;
  retryable: boolean;
}

export const ERROR_CODES = {
  0: { http: 200, action: 'block', retryable: false },
  1001: { http: 400, action: 'block', retryable: false },
  1002: { http: 401, action: 'relogin', retryable: false },
  1003: { http: 403, action: 'home', retryable: false },
  1004: { http: 404, action: 'home', retryable: false },
  1005: { http: 409, action: 'retry', retryable: true },
  2001: { http: 402, action: 'paywall', retryable: false },
  2002: { http: 429, action: 'retry', retryable: true },
  3001: { http: 504, action: 'later', retryable: true },
  3002: { http: 415, action: 'rerecord', retryable: false },
  3003: { http: 422, action: 'rerecord', retryable: false },
  3004: { http: 410, action: 'rerecord', retryable: false },
  4001: { http: 422, action: 'switch_topic', retryable: false },
  5001: { http: 500, action: 'retry', retryable: true },
} as const satisfies Record<number, ErrorCodeMeta>;

export type ErrorCode = keyof typeof ERROR_CODES;

export function errorMeta(code: number): ErrorCodeMeta {
  return ERROR_CODES[code as ErrorCode] ?? ERROR_CODES[5001];
}

export const ERROR_MESSAGES: Record<ErrorCode, string> = {
  0: 'ok',
  1001: '参数有误，请检查后重试',
  1002: '登录已过期，请重新登录',
  1003: '无权访问该内容',
  1004: '内容不存在',
  1005: '重复提交，请稍后重试',
  2001: '今日免费额度已用完',
  2002: '操作太频繁，请稍后再试',
  3001: '评分服务超时，可稍后出分',
  3002: '音频格式不支持，请重新录制',
  3003: '录音太短或没有声音，请再读一次',
  3004: '录音已过期，请重新录制',
  4001: '这个话题我们先换个方向',
  5001: '服务暂时不可用，请稍后重试',
};
