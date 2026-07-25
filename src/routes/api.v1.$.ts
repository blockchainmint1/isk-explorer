import { createFileRoute } from "@tanstack/react-router";

const NEW_API = "https://api.mempool.iskandercoin.com";

// Same-origin proxy for the mempool node's /api/v1/* surface. The upstream
// emits duplicate Access-Control-Allow-Origin headers on several endpoints
// (fees, statistics, hashrate, difficulty-adjustment, reward-stats), which
// browsers reject. Routing through this proxy avoids CORS entirely and lets
// external callers keep hitting the API on our domain.
async function proxy(url: string, method: string, body: BodyInit | null) {
  const upstream = await fetch(url, { method, body });
  const headers = new Headers();
  const ct = upstream.headers.get("content-type");
  if (ct) headers.set("content-type", ct);
  headers.set("access-control-allow-origin", "*");
  headers.set("access-control-allow-methods", "GET, POST, OPTIONS");
  headers.set("access-control-allow-headers", "Content-Type, Authorization");
  headers.set("cache-control", "public, max-age=5");
  return new Response(upstream.body, { status: upstream.status, headers });
}

export const Route = createFileRoute("/api/v1/$")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const splat = params._splat ?? "";
        const search = new URL(request.url).search;
        return proxy(`${NEW_API}/api/v1/${splat}${search}`, "GET", null);
      },
      POST: async ({ request, params }) => {
        const splat = params._splat ?? "";
        const search = new URL(request.url).search;
        const body = await request.arrayBuffer();
        return proxy(`${NEW_API}/api/v1/${splat}${search}`, "POST", body);
      },
      OPTIONS: async () =>
        new Response(null, {
          status: 204,
          headers: {
            "access-control-allow-origin": "*",
            "access-control-allow-methods": "GET, POST, OPTIONS",
            "access-control-allow-headers": "Content-Type, Authorization",
            "access-control-max-age": "86400",
          },
        }),
    },
  },
});