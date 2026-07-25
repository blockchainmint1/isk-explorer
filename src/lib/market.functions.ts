import { createServerFn } from "@tanstack/react-start";

const ISK_API = "https://api.mempool.iskandercoin.com/api/v1";
const BITMART = "https://api-cloud.bitmart.com/spot/quotation/v3";
const BITMART_SYMBOL = "ISK$_USDT";
const BITMART_SYMBOL_ENC = encodeURIComponent(BITMART_SYMBOL);
const BITMART_TRADE_URL = `https://www.bitmart.com/trade/en-US?symbol=${BITMART_SYMBOL_ENC}`;

export type MarketSource =
  | "bitmart"
  | "iskandercoin"
  | "coinmarketcap"
  | "coingecko"
  | "none";

export interface MarketData {
  priceUsd: number;
  marketCapUsd: number;
  circulatingSupply: number;
  totalSupply: number | null;
  maxSupply: number | null;
  priceChange24h: number;
  priceChange7d: number | null;
  volume24hUsd: number;
  high24h: number | null;
  low24h: number | null;
  rank: number | null;
  lastUpdated: string;
  source: MarketSource;
}

const EMPTY: MarketData = {
  priceUsd: 0,
  marketCapUsd: 0,
  circulatingSupply: 0,
  totalSupply: null,
  maxSupply: null,
  priceChange24h: 0,
  priceChange7d: null,
  volume24hUsd: 0,
  high24h: null,
  low24h: null,
  rank: null,
  lastUpdated: "",
  source: "none",
};

async function getJson(url: string, init?: RequestInit): Promise<any | null> {
  try {
    const res = await fetch(url, {
      ...init,
      headers: { accept: "application/json", ...(init?.headers ?? {}) },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.error("fetch failed", url, err);
    return null;
  }
}

/** BitMart v3 ticker tuple positions. */
interface BitmartTicker {
  last: number;
  volumeBase: number;
  volumeQuote: number;
  open24h: number;
  high24h: number;
  low24h: number;
  fluctuation: number; // fraction, e.g. 0.03066 = +3.066%
  ts: number;
}

async function bitmartTicker(): Promise<BitmartTicker | null> {
  const j = await getJson(`${BITMART}/ticker?symbol=${BITMART_SYMBOL_ENC}`);
  const d = j?.data;
  if (!d) return null;
  const n = (v: unknown) => (v == null ? 0 : Number(v));
  // v3 ticker returns an object; older shapes return the raw array.
  if (Array.isArray(d)) {
    return {
      last: n(d[1]),
      volumeBase: n(d[2]),
      volumeQuote: n(d[3]),
      open24h: n(d[4]),
      high24h: n(d[5]),
      low24h: n(d[6]),
      fluctuation: n(d[7]),
      ts: n(d[12]),
    };
  }
  return {
    last: n(d.last),
    volumeBase: n(d.v_24h),
    volumeQuote: n(d.qv_24h),
    open24h: n(d.open_24h),
    high24h: n(d.high_24h),
    low24h: n(d.low_24h),
    fluctuation: n(d.fluctuation),
    ts: n(d.ts),
  };
}

/** Circulating / max supply straight from the ISK indexer. */
async function iskSupply(): Promise<{
  circulating: number;
  max: number | null;
} | null> {
  const j = await getJson(`${ISK_API}/supply`);
  if (!j) return null;
  const circulating = Number(j.circulating ?? 0);
  if (!circulating) return null;
  return { circulating, max: j.max != null ? Number(j.max) : 50_000_000 };
}

/** Mempool-compatible price feed served by the ISK API (BitMart-backed). */
async function iskPrice(): Promise<number | null> {
  const j = await getJson(`${ISK_API}/prices`);
  const usd = Number(j?.USD ?? 0);
  return usd > 0 ? usd : null;
}

export const getMarketData = createServerFn({ method: "GET" }).handler(
  async (): Promise<MarketData> => {
    const [ticker, supply, apiPrice, history] = await Promise.all([
      bitmartTicker(),
      iskSupply(),
      iskPrice(),
      bitmartHistory(8),
    ]);

    const priceUsd = ticker?.last || apiPrice || 0;
    if (!priceUsd) return EMPTY;

    const circulating = supply?.circulating ?? 0;
    const maxSupply = supply?.max ?? 50_000_000;

    // 7d change from daily candles when we have at least a week of history.
    let change7d: number | null = null;
    const pts = history?.points ?? [];
    if (pts.length >= 2) {
      const first = pts[0].p;
      if (first > 0) change7d = ((priceUsd - first) / first) * 100;
    }

    return {
      priceUsd,
      marketCapUsd: circulating * priceUsd,
      circulatingSupply: circulating,
      totalSupply: circulating || null,
      maxSupply,
      priceChange24h: ticker ? ticker.fluctuation * 100 : 0,
      priceChange7d: change7d,
      volume24hUsd: ticker?.volumeQuote ?? 0,
      high24h: ticker?.high24h ?? null,
      low24h: ticker?.low24h ?? null,
      rank: null,
      lastUpdated: new Date(
        ticker?.ts ? ticker.ts : Date.now(),
      ).toISOString(),
      source: ticker ? "bitmart" : "iskandercoin",
    };
  },
);

export interface PricePoint {
  t: number; // unix seconds
  p: number; // usd price
  v?: number; // usd volume
}

export interface PriceHistory {
  points: PricePoint[];
  source: string;
}

/** Daily candles from BitMart: [t, open, high, low, close, baseVol, quoteVol] */
async function bitmartHistory(days: number): Promise<PriceHistory | null> {
  const before = Math.floor(Date.now() / 1000);
  const j = await getJson(
    `${BITMART}/klines?symbol=${BITMART_SYMBOL_ENC}&step=1440&before=${before}&limit=${days}`,
  );
  const rows: unknown[][] = j?.data ?? [];
  if (!Array.isArray(rows) || !rows.length) return null;
  const points = rows
    .map((r) => {
      const t = Number(r[0]);
      const close = Number(r[4]);
      const quoteVol = Number(r[6]);
      if (!t || !Number.isFinite(close)) return null;
      const pt: PricePoint = { t, p: close };
      if (Number.isFinite(quoteVol)) pt.v = quoteVol;
      return pt;
    })
    .filter((x): x is PricePoint => x !== null)
    .sort((a, b) => a.t - b.t);
  if (!points.length) return null;
  return { points, source: "bitmart" };
}

export const getPriceHistory = createServerFn({ method: "GET" }).handler(
  async (): Promise<PriceHistory> => {
    const hist = await bitmartHistory(30);
    return hist ?? { points: [], source: "none" };
  },
);

export interface Ticker {
  exchange: string;
  exchangeUrl?: string;
  pair: string; // e.g. "ISK/USDT"
  priceUsd: number | null;
  volume24hUsd: number | null;
  tradeUrl?: string;
  lastTraded?: string;
}

export interface Tickers {
  tickers: Ticker[];
  source: "bitmart" | "none";
}

export const getMarketTickers = createServerFn({ method: "GET" }).handler(
  async (): Promise<Tickers> => {
    const t = await bitmartTicker();
    if (!t) return { tickers: [], source: "none" };
    return {
      tickers: [
        {
          exchange: "BitMart",
          exchangeUrl: "https://www.bitmart.com",
          pair: "ISK/USDT",
          priceUsd: t.last,
          volume24hUsd: t.volumeQuote,
          tradeUrl: BITMART_TRADE_URL,
          lastTraded: t.ts ? new Date(t.ts).toISOString() : undefined,
        },
      ],
      source: "bitmart",
    };
  },
);

export function marketSourceLabel(source: string | undefined): string {
  switch (source) {
    case "bitmart":
      return "via BitMart";
    case "iskandercoin":
      return "via ISK API";
    case "coinmarketcap":
      return "via CoinMarketCap";
    case "coingecko":
      return "via CoinGecko";
    default:
      return "no source";
  }
}
