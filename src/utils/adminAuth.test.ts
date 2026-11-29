import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AdminStatusHttpError,
  fetchAdminStatusWithRetry,
  parseAdminStatusPayload,
} from './adminAuth.ts';

test('parseAdminStatusPayload parses valid JSON status response', () => {
  const result = parseAdminStatusPayload(
    200,
    true,
    'application/json; charset=utf-8',
    JSON.stringify({ setupRequired: true, usesEnvPasscode: false }),
  );
  assert.deepEqual(result, { setupRequired: true, usesEnvPasscode: false });
});

test('parseAdminStatusPayload flags HTML fallback responses clearly without retry loop on 200 HTML', () => {
  assert.throws(
    () =>
      parseAdminStatusPayload(
        200,
        true,
        'text/html; charset=utf-8',
        '<!doctype html><html></html>',
      ),
    (err: unknown) =>
      err instanceof AdminStatusHttpError &&
      err.retryable === false &&
      err.message.includes('HTML page instead of JSON'),
  );
});

test('fetchAdminStatusWithRetry retries transient 503 responses and succeeds', async () => {
  let calls = 0;
  const mockFetch = (async () => {
    calls += 1;
    if (calls < 3) {
      return new Response('<html>503 Service Unavailable</html>', {
        status: 503,
        headers: { 'content-type': 'text/html' },
      });
    }
    return new Response(
      JSON.stringify({ setupRequired: false, usesEnvPasscode: true }),
      {
        status: 200,
        headers: { 'content-type': 'application/json' },
      },
    );
  }) as typeof fetch;

  const result = await fetchAdminStatusWithRetry(mockFetch, {
    maxAttempts: 3,
    baseDelayMs: 0,
  });

  assert.equal(calls, 3);
  assert.deepEqual(result, { setupRequired: false, usesEnvPasscode: true });
});

test('fetchAdminStatusWithRetry retries network errors and throws after maxAttempts', async () => {
  let calls = 0;
  const mockFetch = (async () => {
    calls += 1;
    throw new TypeError('Failed to fetch');
  }) as typeof fetch;

  await assert.rejects(
    () =>
      fetchAdminStatusWithRetry(mockFetch, {
        maxAttempts: 2,
        baseDelayMs: 0,
      }),
    /Failed to fetch/,
  );
  assert.equal(calls, 2);
});
