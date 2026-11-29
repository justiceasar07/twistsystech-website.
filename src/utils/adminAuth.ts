export interface AdminStatusResult {
  setupRequired: boolean;
  usesEnvPasscode: boolean;
}

export class AdminStatusHttpError extends Error {
  readonly status: number;
  readonly retryable: boolean;

  constructor(message: string, status: number, retryable: boolean) {
    super(message);
    this.name = 'AdminStatusHttpError';
    this.status = status;
    this.retryable = retryable;
  }
}

export function parseAdminStatusPayload(
  status: number,
  ok: boolean,
  contentType: string,
  rawBody: string,
): AdminStatusResult {
  const normalizedType = contentType.toLowerCase();
  if (!normalizedType.includes('application/json')) {
    const isHtml = normalizedType.includes('text/html') || rawBody.trimStart().startsWith('<');
    if (isHtml) {
      throw new AdminStatusHttpError(
        'Could not reach the Owner Studio backend API (received an HTML page instead of JSON). Ensure the server is running and click Retry.',
        status,
        status >= 500 || status === 0,
      );
    }
    throw new AdminStatusHttpError(
      `Unexpected server response (${status || 'unknown'}). Please retry.`,
      status,
      status >= 500 || status === 0,
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    throw new AdminStatusHttpError(
      'Received an invalid response from the authentication server.',
      status,
      status >= 500,
    );
  }

  if (!ok) {
    const errMsg =
      parsed && typeof parsed === 'object' && 'error' in parsed && typeof (parsed as { error?: unknown }).error === 'string'
        ? (parsed as { error: string }).error
        : `Authentication status check failed (${status}).`;
    throw new AdminStatusHttpError(errMsg, status, status >= 500 || status === 429);
  }

  const record = (parsed && typeof parsed === 'object' ? parsed : {}) as {
    setupRequired?: unknown;
    usesEnvPasscode?: unknown;
  };

  return {
    setupRequired: Boolean(record.setupRequired),
    usesEnvPasscode: Boolean(record.usesEnvPasscode),
  };
}

export async function fetchAdminStatusWithRetry(
  fetcher: typeof fetch = fetch,
  options: { maxAttempts?: number; baseDelayMs?: number } = {},
): Promise<AdminStatusResult> {
  const maxAttempts = Math.max(1, options.maxAttempts ?? 3);
  const baseDelayMs = Math.max(0, options.baseDelayMs ?? 500);

  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const res = await fetcher('/api/admin/status', {
        method: 'GET',
        cache: 'no-store',
        credentials: 'same-origin',
        headers: {
          Accept: 'application/json',
        },
      });
      const contentType = res.headers.get('content-type') || '';
      const rawBody = await res.text();
      return parseAdminStatusPayload(res.status, res.ok, contentType, rawBody);
    } catch (err) {
      lastError = err;
      const shouldRetry =
        attempt < maxAttempts &&
        (!(err instanceof AdminStatusHttpError) || err.retryable);

      if (!shouldRetry) {
        break;
      }

      if (baseDelayMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, baseDelayMs * attempt));
      }
    }
  }

  if (lastError instanceof Error) {
    throw lastError;
  }
  throw new Error('Could not reach server authentication status.');
}
