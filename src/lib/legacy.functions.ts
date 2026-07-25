import { createServerFn } from "@tanstack/react-start";

// All data here is sourced from the node RPC (via `@/lib/isk-rpc.server`) or the
// mempool API — never from the old explorer.iskandercoin.com box — so this app
// keeps working after DNS moves to it.

export interface LegacyPeer {
  createdAt: string;
  address: string;
  port: string;
  protocol: string;
  version: string;
  country: string;
  country_code: string;
}

export interface LegacyMovement {
  blockindex: number;
  blockhash: string;
  txid: string;
  recipients: number;
  amount: number;
  timestamp: number;
}

export interface RichlistEntry {
  rank: number;
  address: string;
  balance: number;
  percent: number;
}

export const getConnectionCount = createServerFn({ method: "GET" }).handler(
  async () => {
    const { rpcCalls } = await import("./isk-rpc.server");
    return (await rpcCalls.getconnectioncount().catch(() => 0)) || 0;
  },
);

export const getNetworkHashps = createServerFn({ method: "GET" }).handler(
  async () => {
    const { rpcCalls } = await import("./isk-rpc.server");
    return (await rpcCalls.getnetworkhashps().catch(() => 0)) || 0;
  },
);

export const getMoneySupply = createServerFn({ method: "GET" }).handler(
  async () => {
    // Prefer the mempool indexer's supply endpoint — it's a fast lookup and
    // keeps this app pointed at api.mempool.iskandercoin.com rather than
    // depending on a direct RPC round trip for a value we read on every load.
    try {
      const res = await fetch(
        "https://api.mempool.iskandercoin.com/api/address/_supply",
        { headers: { accept: "application/json" } },
      );
      if (res.ok) {
        const j = (await res.json()) as { circulating?: number; circulating_sats?: number };
        if (typeof j.circulating === "number" && j.circulating > 0) return j.circulating;
        if (typeof j.circulating_sats === "number" && j.circulating_sats > 0) {
          return j.circulating_sats / 1e8;
        }
      }
    } catch {
      // fall through to RPC
    }
    const { rpcCalls } = await import("./isk-rpc.server");
    const info = await rpcCalls.gettxoutsetinfo().catch(() => null);
    return info?.total_amount ?? 0;
  },
);

// Hashrate history derived from the mempool indexer's difficulty-adjustment
// series. The `/api/v1/mining/hashrate/*` endpoint returns an empty hashrate
// array on this node, so we compute it ourselves:
//   H ≈ difficulty * 2^32 / avg_block_time
// Between two adjacent retargets the difficulty in effect is the *older*
// entry's value, and avg_block_time is (t_new - t_old) / (h_new - h_old).
type Adjustment = [time: number, height: number, difficulty: number, adjustment: number];
type HashratePeriod = "7d" | "1m" | "3m" | "6m" | "1y" | "3y";
export const getHashrateHistory = createServerFn({ method: "GET" })
  .inputValidator((input: { period?: HashratePeriod } | undefined) => ({
    period: input?.period ?? "7d",
  }))
  .handler(async ({ data }): Promise<{
    hashrates: { timestamp: number; avgHashrate: number }[];
    currentHashrate: number;
  }> => {
    // The mempool endpoint doesn't support a true 7d window; request a wider
    // period and filter down to the last 7 days when needed.
    const upstreamPeriod = data.period === "7d" ? "1m" : data.period;
    const res = await fetch(
      `https://api.mempool.iskandercoin.com/api/v1/mining/difficulty-adjustments/${upstreamPeriod}`,
      { headers: { accept: "application/json" } },
    );
    if (!res.ok) return { hashrates: [], currentHashrate: 0 };
    const raw = (await res.json()) as Adjustment[];
    // Sort ascending by time so we can walk pairs chronologically.
    let sorted = [...raw].sort((a, b) => a[0] - b[0]);
    if (data.period === "7d") {
      const latest = sorted[sorted.length - 1]?.[0] ?? 0;
      const cutoff = latest - 7 * 24 * 60 * 60;
      sorted = sorted.filter(([t]) => t >= cutoff);
    }
    const points: { timestamp: number; avgHashrate: number }[] = [];
    for (let i = 1; i < sorted.length; i++) {
      const [tPrev, hPrev, dPrev] = sorted[i - 1];
      const [tNow, hNow] = sorted[i];
      const dt = tNow - tPrev;
      const dh = hNow - hPrev;
      if (dt <= 0 || dh <= 0) continue;
      const avgBlockTime = dt / dh;
      const hashrate = (dPrev * Math.pow(2, 32)) / avgBlockTime;
      points.push({ timestamp: tNow, avgHashrate: hashrate });
    }
    // Current hashrate: use the most recent difficulty against the target
    // block time (180s — Iskander Coin mines 3-minute blocks).
    const latest = sorted[sorted.length - 1];
    let currentHashrate = latest ? (latest[2] * Math.pow(2, 32)) / 180 : 0;

    // The difficulty-adjustments feed is empty on this node; fall back to the
    // mining hashrate endpoint so the tile still shows a live figure.
    if (!currentHashrate) {
      try {
        const alt = await fetch(
          "https://api.mempool.iskandercoin.com/api/v1/mining/hashrate/3d",
          { headers: { accept: "application/json" } },
        );
        if (alt.ok) {
          const j = (await alt.json()) as {
            currentHashrate?: number;
            hashrates?: { timestamp: number; avgHashrate: number }[];
          };
          currentHashrate = j.currentHashrate ?? 0;
          if (!points.length && j.hashrates?.length) points.push(...j.hashrates);
        }
      } catch {
        // keep 0
      }
    }

    return { hashrates: points, currentHashrate };
  });


export const getNetworkPeers = createServerFn({ method: "GET" }).handler(
  async (): Promise<LegacyPeer[]> => {
    const { rpcCalls } = await import("./isk-rpc.server");
    const peers = await rpcCalls.getpeerinfo().catch(() => []);
    return peers.map((p) => {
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
  },
);

export const getLargeMovements = createServerFn({ method: "GET" })
  .inputValidator((input: { min?: number; count?: number } | undefined) => ({
    min: Math.max(1, input?.min ?? 5000),
    count: Math.min(200, Math.max(1, input?.count ?? 50)),
  }))
  .handler(async (): Promise<LegacyMovement[]> => {
    // The old Iquidus box maintained an off-chain index of "large txs"; the
    // new node doesn't. Rather than scan every recent block on every load,
    // we return an empty list until we build a dedicated indexer for this.
    return [];
  });

interface UpstreamRichlist {
  computed_at: number;
  indexed_tip: number;
  total_entries: number;
  entries: { address: string; balance: number; utxo_count: number }[];
}

export const getRichlist = createServerFn({ method: "GET" })
  .inputValidator((input: { count?: number } | undefined) => ({
    count: Math.min(500, Math.max(1, input?.count ?? 100)),
  }))
  .handler(async ({ data }): Promise<{
    entries: RichlistEntry[];
    source: string;
    supplySats: number;
    indexedTip: number;
  }> => {
    const res = await fetch(
      `https://api.mempool.iskandercoin.com/api/address/_richlist?limit=${data.count}`,
      { headers: { accept: "application/json" } },
    );
    if (!res.ok) return { entries: [], source: "none", supplySats: 0, indexedTip: 0 };
    const snap = (await res.json()) as UpstreamRichlist;
    // Authoritative circulating supply straight from the mempool indexer.
    let supplyTxc = 0;
    try {
      const sres = await fetch(
        "https://api.mempool.iskandercoin.com/api/address/_supply",
        { headers: { accept: "application/json" } },
      );
      if (sres.ok) {
        const sj = (await sres.json()) as { circulating?: number; circulating_sats?: number };
        supplyTxc =
          sj.circulating ??
          (sj.circulating_sats ? sj.circulating_sats / 1e8 : 0);
      }
    } catch {
      supplyTxc = 0;
    }
    // Fallback: sum of returned balances if supply lookup fails (will under-report).
    const supplySats =
      supplyTxc > 0
        ? Math.round(supplyTxc * 1e8)
        : snap.entries.reduce((acc, e) => acc + e.balance, 0);
    const entries: RichlistEntry[] = snap.entries.map((e, idx) => ({
      rank: idx + 1,
      address: e.address,
      balance: e.balance,
      percent: supplySats > 0 ? (e.balance / supplySats) * 100 : 0,
    }));
    return { entries, source: "indexer", supplySats, indexedTip: snap.indexed_tip };
  });
