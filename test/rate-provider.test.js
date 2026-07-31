import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchRate } from "../src/rate-provider.js";

afterEach(() => vi.restoreAllMocks());

describe("rate provider", () => {
  it("rejects symbols outside the allowlist", async () => {
    const response = await fetchRate("EURJPY", { TWELVE_DATA_API_KEY: "secret" }, new Request("https://example.com/api/rate"));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: { code: "INVALID_SYMBOL", message: "Unsupported rate symbol" } });
  });

  it("returns a normalized rate and never exposes the key", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ price: "150.123" }), { status: 200 })));
    const response = await fetchRate("USDJPY", { TWELVE_DATA_API_KEY: "secret" }, new Request("https://example.com/api/rate"), null);
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body).toMatchObject({ symbol: "USDJPY", rate: 150.123, source: "twelve-data", cached: false });
    expect(JSON.stringify(body)).not.toContain("secret");
  });

  it("maps upstream failures to a safe error", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("upstream", { status: 503 })));
    const response = await fetchRate("USDJPY", { TWELVE_DATA_API_KEY: "secret" }, new Request("https://example.com/api/rate"), null);
    expect(response.status).toBe(502);
    expect((await response.json()).error.code).toBe("RATE_PROVIDER_ERROR");
  });
});
