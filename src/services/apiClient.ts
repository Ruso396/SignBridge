import { API_BASE_URL, API_TIMEOUT_MS } from '@/config/api';

type ApiEnvelope<T> = {
  success: boolean;
  data: T;
  error: { code: string; message: string; fields?: Record<string, string> } | null;
};

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;
  readonly fields?: Record<string, string>;

  constructor(code: string, message: string, status = 0, fields?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.fields = fields;
  }
}

let currentToken: string | null = null;

/** The auth context owns the token; the client only sends it. */
export function setApiToken(token: string | null): void {
  currentToken = token;
}

export function getApiToken(): string | null {
  return currentToken;
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'DELETE';
  body?: unknown;
  auth?: boolean;
  timeoutMs?: number;
  signal?: AbortSignal;
};

function buildNetworkMessage(): string {
  return `Cannot reach the SignBridge server at ${API_BASE_URL}. Make sure WAMP (Apache + MySQL) is running and the API base URL is correct for this device.`;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = true, timeoutMs = API_TIMEOUT_MS, signal } = options;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  const forwardAbort = () => controller.abort();
  signal?.addEventListener('abort', forwardAbort);

  const headers: Record<string, string> = { Accept: 'application/json' };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth && currentToken) {
    headers.Authorization = `Bearer ${currentToken}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const raw = await response.text();
    let parsed: ApiEnvelope<T> | null = null;

    if (raw.length > 0) {
      try {
        parsed = JSON.parse(raw) as ApiEnvelope<T>;
      } catch {
        throw new ApiError(
          'invalid_response',
          'The server returned an unexpected response. Check that the API folder is served by Apache.',
          response.status
        );
      }
    }

    if (!response.ok || !parsed || parsed.success === false) {
      const error = parsed?.error;
      throw new ApiError(
        error?.code ?? `http_${response.status}`,
        error?.message ?? `Request failed (HTTP ${response.status}).`,
        response.status,
        error?.fields
      );
    }

    return parsed.data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if ((error as Error)?.name === 'AbortError') {
      throw new ApiError('timeout', `The server at ${API_BASE_URL} did not respond in time.`);
    }

    throw new ApiError('network_error', buildNetworkMessage());
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener('abort', forwardAbort);
  }
}
