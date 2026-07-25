import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy — ISK Explorer" },
      {
        name: "description",
        content: "Privacy policy for the ISK Explorer block explorer.",
      },
      { property: "og:title", content: "ISK Explorer — Privacy" },
      {
        property: "og:description",
        content: "We don't track you. Read how the ISK Explorer handles data.",
      },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 space-y-6">
      <div className="space-y-2">
        <span className="label-eyebrow">Legal</span>
        <h1 className="text-3xl font-semibold tracking-tight">Privacy</h1>
        <p className="text-xs text-muted-foreground">
          Last updated: June 15, 2026
        </p>
      </div>

      <div className="prose-invert space-y-4 text-sm text-muted-foreground leading-relaxed">
        <p>
          ISK Explorer is a stateless front-end for the public Iskander Coin
          mempool API. We don't run accounts, we don't run ads, and we don't
          set tracking cookies.
        </p>

        <h2 className="text-base font-semibold text-foreground pt-2">
          What we collect
        </h2>
        <p>
          When you load this site, our hosting provider (Cloudflare) records
          standard request logs: IP address, user-agent, and the URL you
          requested. These logs are used to keep the site online and to
          investigate abuse. We don't sell or share them.
        </p>

        <h2 className="text-base font-semibold text-foreground pt-2">
          What we proxy
        </h2>
        <p>
          Block, transaction, and mempool data are fetched from{" "}
          <span className="font-mono">api.mempool.iskandercoin.com</span>. Network
          peer, hashrate, supply, and large-movement data are proxied through
          this site from <span className="font-mono">explorer.iskandercoin.com</span>.
          USD market data is fetched from CoinGecko.
        </p>
        <p>
          When you search for a block height, transaction id, or address, that
          query is sent to those upstream APIs to fetch the answer. Don't
          search for anything you wouldn't want logged by a public REST API.
        </p>

        <h2 className="text-base font-semibold text-foreground pt-2">
          Cookies and storage
        </h2>
        <p>
          None. No cookies, no local storage, no analytics scripts.
        </p>

        <h2 className="text-base font-semibold text-foreground pt-2">
          Questions
        </h2>
        <p>
          For anything else, reach out via{" "}
          <a
            href="https://iskandercoin.com"
            className="text-primary hover:underline"
            target="_blank"
            rel="noreferrer"
          >
            iskandercoin.com
          </a>
          .
        </p>
      </div>
    </div>
  );
}