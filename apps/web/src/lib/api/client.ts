import { ERROR_MESSAGES, errorMeta, type ErrorAction } from '@xikan/shared';

export interface ApiEnvelope<T> {
  code: number;
  message: string;
  data: T;
  request_id: string;
}

export class ApiError extends Error {
  readonly code: number;
  readonly requestId: string;
  readonly action: ErrorAction;
  readonly retryable: boolean;

  constructor(code: number, message: string, requestId: string) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.requestId = requestId;
    const meta = errorMeta(code);
    this.action = meta.action;
    this.retryable = meta.retryable;
  }
}

const BASE_URL = '/v1';

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init.headers ?? {}),
      },
    });
  } catch {
    throw new ApiError(5001, '网络不可用，请检查连接后重试', 'local');
  }

  const payload = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;
  if (!payload) {
    throw new ApiError(5001, '响应解析失败，请稍后重试', 'local');
  }
  if (payload.code !== 0) {
    throw new ApiError(
      payload.code,
      payload.message || ERROR_MESSAGES[payload.code as keyof typeof ERROR_MESSAGES] || '请求失败',
      payload.request_id,
    );
  }
  return payload.data;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body: body === undefined ? undefined : JSON.stringify(body) }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PATCH', body: body === undefined ? undefined : JSON.stringify(body) }),
};
