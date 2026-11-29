import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { GATEWAY_RETRY_DELAYS_MS, isGatewayFailure, withGatewayRetry } from "./gatewayRetry";

function scripted(responses: Array<{ status: number; data?: unknown } | Error>) {
  let calls = 0;
  const call = async () => {
    const next = responses[calls++]!;
    if (next instanceof Error) throw next;
    return { status: next.status, ok: next.status < 400, data: next.data ?? {} };
  };
  return { call, calls: () => calls };
}

describe("gateway retry", () => {
  it("tries the Read again after a proxy 503, waiting 2s then 5s", async () => {
    const waits: number[] = [];
    const { call, calls } = scripted([{ status: 503 }, { status: 502 }, { status: 200, data: { jobId: "j" } }]);
    const res = await withGatewayRetry(call, { sleep: async (ms) => void waits.push(ms) });
    assert.equal(res.ok, true);
    assert.equal(calls(), 3);
    assert.deepEqual(waits, GATEWAY_RETRY_DELAYS_MS);
  });

  it("tries again after a dropped connection", async () => {
    const { call, calls } = scripted([new TypeError("Failed to fetch"), { status: 200 }]);
    const res = await withGatewayRetry(call, { sleep: async () => undefined });
    assert.equal(res.ok, true);
    assert.equal(calls(), 2);
  });

  it("shows an API error with a message straight away", async () => {
    const { call, calls } = scripted([{ status: 502, data: { error: "Could not read the CV" } }]);
    const res = await withGatewayRetry(call, { sleep: async () => undefined });
    assert.equal(res.status, 502);
    assert.equal(calls(), 1);
    assert.equal(isGatewayFailure(409, {}), false);
    assert.equal(isGatewayFailure(429, { error: "Too many requests" }), true);
  });

  it("returns the last failure after two retries", async () => {
    const { call, calls } = scripted([{ status: 503 }, { status: 503 }, { status: 503 }]);
    const res = await withGatewayRetry(call, { sleep: async () => undefined });
    assert.equal(res.status, 503);
    assert.equal(calls(), 3);
  });
});
