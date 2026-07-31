const API_BASE = "https://api.twelvedata.com/price";
import { RATE_SYMBOLS } from "./instruments.js";

const ALLOWED_SYMBOLS = new Set(RATE_SYMBOLS);
const CACHE_SECONDS = 60;

function json(data, status, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...extraHeaders },
  });
}

function errorResponse(code, message, status) {
  return json({ error: { code, message } }, status, { "cache-control": "no-store" });
}

function providerSymbol(symbol) {
  return `${symbol.slice(0, 3)}/${symbol.slice(3)}`;
}

export async function fetchRate(symbol, env, request, cache = globalThis.caches?.default) {
  if (!ALLOWED_SYMBOLS.has(symbol)) return errorResponse("INVALID_SYMBOL", "Unsupported rate symbol", 400);
  if (!env?.TWELVE_DATA_API_KEY) return errorResponse("RATE_PROVIDER_NOT_CONFIGURED", "Rate provider is not configured", 503);

  const cacheKey = new Request(new URL(`/api/rate?symbol=${symbol}`, request.url).toString(), { method: "GET" });
  if (cache) {
    const cached = await cache.match(cacheKey);
    if (cached) {
      const body = await cached.json();
      return json({ ...body, cached: true }, 200, { "cache-control": `public, max-age=${CACHE_SECONDS}` });
    }
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  let response;
  try {
    const url = new URL(API_BASE);
    url.searchParams.set("symbol", providerSymbol(symbol));
    response = await fetch(url, {
      headers: { Authorization: `apikey ${env.TWELVE_DATA_API_KEY}` },
      signal: controller.signal,
    });
  } catch (error) {
    if (error?.name === "AbortError") return errorResponse("RATE_PROVIDER_TIMEOUT", "Rate provider timed out", 504);
    return errorResponse("RATE_PROVIDER_UNAVAILABLE", "Rate provider is unavailable", 502);
  } finally {
    clearTimeout(timeout);
  }

  if (response.status === 429) return errorResponse("RATE_LIMITED", "Rate provider rate limit reached", 502);
  if (!response.ok) return errorResponse("RATE_PROVIDER_ERROR", "Rate provider returned an error", 502);

  let payload;
  try {
    payload = await response.json();
  } catch {
    return errorResponse("RATE_PROVIDER_INVALID_RESPONSE", "Rate provider returned invalid JSON", 502);
  }
  const rate = Number(payload?.price);
  if (!Number.isFinite(rate) || rate <= 0) {
    return errorResponse("RATE_PROVIDER_INVALID_RATE", "Rate provider returned an invalid rate", 502);
  }

  const result = { symbol, rate, source: "twelve-data", fetchedAt: new Date().toISOString(), cached: false };
  const resultResponse = json(result, 200, { "cache-control": `public, max-age=${CACHE_SECONDS}` });
  if (cache) await cache.put(cacheKey, resultResponse.clone());
  return resultResponse;
}
