/** Waits before the 2nd and 3rd try of a request the proxy turned away. */
export const GATEWAY_RETRY_DELAYS_MS = [2_000, 5_000];

const GATEWAY_STATUSES = new Set([429, 502, 503, 504]);

/**
 * A 429 / 502 / 503 / 504 without our API's JSON error came from the proxy or
 * provider in front of it (restart, cold start, rate limit): the same request
 * usually works a moment later. An API error with a message is shown as is.
 */
export function isGatewayFailure(status: number, data: unknown): boolean {
  if (!GATEWAY_STATUSES.has(status)) return false;
  const row = (data && typeof data === "object" ? data : {}) as { error?: unknown; message?: unknown };
  const hasMessage = [row.error, row.message].some((v) => typeof v === "string" && v.trim());
  return !hasMessage || status === 429;
}

export type GatewayResponse = { status: number; ok: boolean; data: unknown };

/** Run `call`; a gateway failure or dropped connection is tried again after 2s, then 5s. */
export async function withGatewayRetry(
  call: () => Promise<GatewayResponse>,
  opts: { delaysMs?: number[]; sleep?: (ms: number) => Promise<void> } = {},
): Promise<GatewayResponse> {
  const delays = opts.delaysMs ?? GATEWAY_RETRY_DELAYS_MS;
  const sleep = opts.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  for (let attempt = 0; ; attempt++) {
    const delay = delays[attempt];
    try {
      const res = await call();
      if (res.ok || delay == null || !isGatewayFailure(res.status, res.data)) return res;
    } catch (err) {
      // fetch rejects with TypeError when the connection drops.
      if (!(err instanceof TypeError) || delay == null) throw err;
    }
    await sleep(delay);
  }
}
