import { fetchRate } from "./rate-provider.js";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/rate") {
      if (request.method !== "GET") return json({ error: { code: "METHOD_NOT_ALLOWED", message: "GET is required" } }, 405);
      const symbol = (url.searchParams.get("symbol") || "").toUpperCase();
      if (!symbol) return json({ error: { code: "MISSING_SYMBOL", message: "symbol is required" } }, 400);
      return fetchRate(symbol, env, request);
    }
    if (env.ASSETS) return env.ASSETS.fetch(request);
    return new Response("Not Found", { status: 404 });
  },
};
