import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms — ISK Explorer" },
      {
        name: "description",
        content: "Terms of use for the ISK Explorer block explorer.",
      },
      { property: "og:title", content: "ISK Explorer — Terms" },
      {
        property: "og:description",
        content: "Terms of use for the ISK Explorer.",
      },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 space-y-6">
      <div className="space-y-2">
        <span className="label-eyebrow">Legal</span>
        <h1 className="text-3xl font-semibold tracking-tight">Terms</h1>
        <p className="text-xs text-muted-foreground">
          Last updated: June 15, 2026
        </p>
      </div>

      <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
        <p>
          ISK Explorer is provided as-is, for informational purposes. It surfaces
          public, on-chain Iskander Coin data fetched from third-party APIs.
        </p>

        <h2 className="text-base font-semibold text-foreground pt-2">
          Not financial advice
        </h2>
        <p>
          Nothing on this site is investment, financial, legal, or tax advice.
          Prices and supply numbers are pulled from public APIs and may be
          delayed, wrong, or zero. Do your own research.
        </p>

        <h2 className="text-base font-semibold text-foreground pt-2">
          No warranty
        </h2>
        <p>
          The service is provided "as is" without warranty of any kind. We don't
          guarantee uptime, accuracy, or that on-chain data shown here matches
          what your wallet sees. Verify anything important against your own node.
        </p>

        <h2 className="text-base font-semibold text-foreground pt-2">
          Acceptable use
        </h2>
        <p>
          Don't hammer the API. If you need a lot of data, run your own mempool
          node — the code is open. We reserve the right to rate-limit or block
          abusive clients.
        </p>

        <h2 className="text-base font-semibold text-foreground pt-2">
          Trademarks
        </h2>
        <p>
          "Iskander Coin", "ISK", and the lone-star mark belong to their respective
          owners. This explorer is community-built and unofficial unless stated
          otherwise.
        </p>
      </div>
    </div>
  );
}