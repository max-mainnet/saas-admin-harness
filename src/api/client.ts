import { z } from 'zod';
import { ApiErrorSchema } from '@/contracts/common';

export class ApiRequestError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: Record<string, unknown>;

  constructor(
    status: number,
    code: string,
    message: string,
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || '/api/v1'
).replace(/\/$/, '');

export interface RequestOptions<TResponse> {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  query?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
  responseSchema: z.ZodType<TResponse>;
  signal?: AbortSignal;
}

function buildUrl(
  path: string,
  query?: Record<string, string | number | boolean | undefined>,
): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const fullPath = `${API_BASE_URL}${normalizedPath}`;
  if (!query) return fullPath;

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') {
      params.set(key, String(value));
    }
  }
  const qs = params.toString();
  return qs ? `${fullPath}?${qs}` : fullPath;
}

export async function apiRequest<TResponse>(
  path: string,
  options: RequestOptions<TResponse>,
): Promise<TResponse> {
  const { method = 'GET', query, body, responseSchema, signal } = options;
  const url = buildUrl(path, query);

  const doFetch = () =>
    fetch(url, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });

  let response = await doFetch();
  let text = await response.text();
  let json: unknown = undefined;

  const parseJson = (raw: string): { ok: true; value: unknown } | { ok: false } => {
    if (!raw) return { ok: true, value: undefined };
    try {
      return { ok: true, value: JSON.parse(raw) };
    } catch {
      return { ok: false };
    }
  };

  let parsedRaw = parseJson(text);

  // Self-heal if MSW Service Worker was evicted after browser idle (returns SPA HTML instead of JSON)
  if (
    !parsedRaw.ok &&
    typeof window !== 'undefined' &&
    import.meta.env.VITE_USE_MOCK !== 'false' &&
    import.meta.env.MODE !== 'test'
  ) {
    const { ensureMockWorkerActive } = await import('@/mocks/browser');
    await ensureMockWorkerActive();
    response = await doFetch();
    text = await response.text();
    parsedRaw = parseJson(text);
  }

  if (!parsedRaw.ok) {
    throw new ApiRequestError(
      response.status,
      'INVALID_JSON',
      `Expected JSON response from ${method} ${path}`,
    );
  }
  json = parsedRaw.value;

  if (!response.ok) {
    const parsedError = ApiErrorSchema.safeParse(json);
    if (parsedError.success) {
      throw new ApiRequestError(
        response.status,
        parsedError.data.code,
        parsedError.data.message,
        parsedError.data.details,
      );
    }
    throw new ApiRequestError(
      response.status,
      'HTTP_ERROR',
      `Request failed with status ${response.status}`,
    );
  }

  const parsed = responseSchema.safeParse(json);
  if (!parsed.success) {
    throw new ApiRequestError(
      500,
      'CONTRACT_VIOLATION',
      `API response for ${method} ${path} failed contract validation: ${parsed.error.issues
        .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
        .join('; ')}`,
    );
  }

  return parsed.data;
}
