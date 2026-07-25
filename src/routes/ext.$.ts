import { createFileRoute } from "@tanstack/react-router";

// Mirror the legacy Iquidus /ext/* API surface. Everything is answered from
// the node RPC + the mempool API so this survives cutting the DNS over from the
// old explorer.iskandercoin.com box. Where the old JSON shape is impractical
// to reproduce byte-for-byte (address/tx shims), we return a sensible modern
// JSON payload — "good enough" per the migration brief.

const MEMPOOL = "https://api.mempool.iskandercoin.com";

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers": "Content-Type, Authorization",
} as const;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "public, max-age=5",
      ...CORS,
    },
  });
}

function text(body: string, status = 200) {
  return new Response(body, {
    status,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=5",
      ...CORS,
    },
  });
}

async function mempool(path: string): Promise<Response> {
  const upstream = await fetch(`${MEMPOOL}${path}`, {
    headers: { accept: "application/json,text/plain,*/*" },
  });
  const headers = new Headers();
  const ct = upstream.headers.get("content-type");
  if (ct) headers.set("content-type", ct);
  Object.entries(CORS).forEach(([k, v]) => headers.set(k, v));
  headers.set("cache-control", "public, max-age=5");
  return new Response(upstream.body, { status: upstream.status, headers });
}

async function handle(path: string, url: URL): Promise<Response> {
  const { rpcCalls } = await import("@/lib/isk-rpc.server");
  const parts = path.split("/").filter(Boolean);
  const head = parts[0] ?? "";

  switch (head) {
    case "getmoneysupply": {
      const info = await rpcCalls.gettxoutsetinfo();
      return text(String(info.total_amount));
    }

    case "getcurrentprice": {
      // Prefer CoinMarketCap (we already have a key); shape mirrors the old
      // Iquidus `{last_price_usdt, last_price_usd}` response.
      const { getMarketData } = await import("@/lib/market.functions");
      const m = await getMarketData();
      return json({
        last_price_usdt: m.priceUsd,
        last_price_usd: m.priceUsd,
      });
    }

    case "getnetworkpeers": {
      // RPC getpeerinfo → old Iquidus peer shape. Country lookup is dropped
      // (was a lookup service on the old box); we surface an "Unknown"
      // placeholder so downstream renderers don't crash on missing keys.
      const peers = await rpcCalls.getpeerinfo();
      const rows = peers.map((p) => {
        const [addr, port] = (p.addr ?? "").split(":");
        return {
          createdAt: p.conntime
            ? new Date(p.conntime * 1000).toISOString()
            : new Date().toISOString(),
          address: addr ?? p.addr ?? "",
          port: port ?? "",
          protocol: String(p.version ?? ""),
          version: p.subver ?? "",
          country: "Unknown",
          country_code: "",
        };
      });
      return json(rows);
    }

    case "getlasttxs": {
      // Old shape: /ext/getlasttxs/0/{min}/{count} → array of large txs.
      // The new node doesn't index this cheaply; we return an empty array
      // rather than shipping a heavy on-demand scan on every call.
      return json([]);
    }

    case "getbalance": {
      // /ext/getbalance/{address} → balance in ISK (decimal string).
      const address = parts[1];
      if (!address) return text("address required", 400);
      const res = await fetch(`${MEMPOOL}/api/v1/address/${address}`);
      if (!res.ok) return text("0");
      const a = (await res.json()) as {
        chain_stats: { funded_txo_sum: number; spent_txo_sum: number };
        mempool_stats: { funded_txo_sum: number; spent_txo_sum: number };
      };
      const sats =
        a.chain_stats.funded_txo_sum - a.chain_stats.spent_txo_sum +
        a.mempool_stats.funded_txo_sum - a.mempool_stats.spent_txo_sum;
      return text((sats / 1e8).toString());
    }

    case "getaddress":
      // /ext/getaddress/{address}
      if (!parts[1]) return text("address required", 400);
      return mempool(`/api/v1/address/${parts[1]}`);

    case "getaddresstxs":
      // /ext/getaddresstxs/{address}/{start}/{length}
      if (!parts[1]) return text("address required", 400);
      return mempool(`/api/v1/address/${parts[1]}/txs`);

    case "gettx":
      // /ext/gettx/{txid}
      if (!parts[1]) return text("txid required", 400);
      return mempool(`/api/v1/tx/${parts[1]}`);

    case "getdistribution":
    case "getbasicstats":
    case "getsummary": {
      // Compose a summary bundle. Matches the fields the old /ext/getsummary
      // was documented to return; extras are ignored by well-behaved clients.
      const [chain, mining, txout] = await Promise.all([
        rpcCalls.getblockchaininfo(),
        rpcCalls.getmininginfo().catch(() => null),
        rpcCalls.gettxoutsetinfo().catch(() => null),
      ]);
      const { getMarketData } = await import("@/lib/market.functions");
      const market = await getMarketData().catch(() => null);
      const conn = await rpcCalls.getconnectioncount().catch(() => 0);
      return json({
        difficulty: chain.difficulty,
        difficultyHybrid: "",
        supply: txout?.total_amount ?? 0,
        hashrate: mining ? (mining.networkhashps / 1e9).toFixed(4) : "0",
        lastPrice: market?.priceUsd ?? 0,
        lastUSDPrice: market?.priceUsd ?? 0,
        connections: conn,
        blockcount: chain.blocks,
        masternodeCountOnline: 0,
        masternodeCountOffline: 0,
      });
    }

    default:
      return new Response("Not found", { status: 404, headers: CORS });
  }
}

export const Route = createFileRoute("/ext/$")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const splat = params._splat ?? "";
        const url = new URL(request.url);
        try {
          return await handle(splat, url);
        } catch (e) {
          return text((e as Error).message ?? "error", 502);
        }
      },
      OPTIONS: async () =>
        new Response(null, {
          status: 204,
          headers: { ...CORS, "access-control-max-age": "86400" },
        }),
    },
  },
});