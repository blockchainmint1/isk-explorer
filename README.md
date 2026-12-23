<div align="center">

# Iskander Coin Explorer

### Honest money, mined by individuals.

Explore the ISK blockchain — from individual transactions to the bigger picture.

**[Open Explorer](https://explorer.iskandercoin.com)** · **[Mempool](https://mempool.iskandercoin.com)** · **[API Docs](https://api.mempool.iskandercoin.com/docs)** · **[Iskander Coin](https://iskandercoin.com)**

**ISK** &nbsp; / &nbsp; **3-minute blocks** &nbsp; / &nbsp; **Sub-cent fees**

</div>

---

## The network, at a glance

An explorer for following Iskander Coin activity, checking transactions, and understanding the network. Blockchain data comes from the ISK mempool API and configured node access; market data comes from BitMart and the ISK price feed.

| Explore | What you'll find |
| :--- | :--- |
| **Blocks & transactions** | Recent blocks, transaction details, and confirmations. |
| **Addresses** | Address balances and transaction history. |
| **Mempool** | Pending transactions and fee information. |
| **Network** | Hashrate history, difficulty, and mining statistics. |
| **Richlist** | Address rankings by balance. |
| **Markets** | ISK price, volume, market capitalization, historical charts, and exchange links. |
| **API** | Endpoint documentation for tools and integrations. |

> **Looking up a payment?** Open the explorer and paste a transaction ID, block hash, or address into the search bar.

## Useful links

| Resource | Address |
| :--- | :--- |
| Explorer | [explorer.iskandercoin.com](https://explorer.iskandercoin.com) |
| Mempool | [mempool.iskandercoin.com](https://mempool.iskandercoin.com) |
| Upstream API documentation | [api.mempool.iskandercoin.com/docs](https://api.mempool.iskandercoin.com/docs) |
| Explorer API guide | [explorer.iskandercoin.com/api](https://explorer.iskandercoin.com/api) |
| Chain & Omni Layer 2 documentation | [iskandercoin.com/build](https://iskandercoin.com/build) |

Live values depend on upstream availability. This README deliberately avoids fixed prices, block heights, or network statistics that would go stale.

---

## Develop locally

### 1. Install and start

Install [Bun](https://bun.sh), clone this repository using its Git URL, and open a terminal in the repository folder. Then run:

```sh
bun install
bun run dev --host 0.0.0.0 --port 8080
```

Open **[localhost:8080](http://localhost:8080)**.

### 2. Configure node access

The public ISK API supplies the main explorer data. Node-backed endpoints also need these server-side environment variables:

| Variable | Purpose |
| :--- | :--- |
| `ISK_RPC_URL` | ISK node RPC address, including its port; accepts a full HTTP(S) URL. |
| `ISK_RPC_USER` | RPC username. |
| `ISK_RPC_PASS` | RPC password. |

The `ISK_RPC_*` secrets connect to the **Iskander Coin** node; no legacy secret names are used as a fallback.

In Lovable, enter credentials in **Project Settings → Secrets**. For local development, supply them through your local environment. Never commit credentials or put them in a `VITE_*` variable: those variables are public to the browser.

### 3. Production commands

```sh
bun run build     # Create a production build
bun run preview   # Preview the production build locally
bun run lint      # Check code quality
```

## Inside the project

Built with **React 19**, **TypeScript**, **TanStack Start & Router**, **TanStack Query**, **Vite**, and **Tailwind CSS v4**. The interface uses Radix UI primitives and Recharts.

```text
src/
├── components/       Shared interface elements and charts
├── hooks/            Shared React hooks
├── lib/              ISK API access, node RPC, and market data
├── routes/           Explorer pages and HTTP endpoints
├── router.tsx        Router setup
├── server.ts         Server entry and error handling
└── styles.css        Theme and global styles
```

Pages use file-based routing in `src/routes/`. The shared layout lives in `src/routes/__root.tsx`; `src/routeTree.gen.ts` is generated automatically and should not be edited by hand.

## Continue in Lovable

Open this project in the **[Lovable editor](https://lovable.dev/projects/8d6eb6b3-b8e5-4432-97f2-2f4a5a466dad)** to describe changes, review the live preview, and publish updates. The repository keeps the source available for local development.

---

<div align="center">

**Part of the [honest.money ecosystem](https://honest.money)**

[Terms](https://explorer.iskandercoin.com/terms) · [Privacy](https://explorer.iskandercoin.com/privacy) · [Manifesto](https://explorer.iskandercoin.com/manifesto) · [Chain & Omni L2 Docs](https://iskandercoin.com/build)

Built with [Lovable](https://lovable.dev).

</div>
