import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";

import appCss from "../styles.css?url";
import { Logo } from "@/components/Logo";
import { SearchBar } from "@/components/SearchBar";
import { ThemeToggle } from "@/components/ThemeToggle";

const themeScript = `!function(){try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark")}else{document.documentElement.classList.remove("dark")}}catch(e){}}();`;

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "ISK Explorer — Iskander Coin Block Explorer" },
      {
        name: "description",
        content:
          "Live Iskander Coin (ISK) network stats and the latest confirmed blocks. Search by block, transaction, or address.",
      },
      { name: "author", content: "ISK Explorer" },
      { property: "og:title", content: "ISK Explorer — Iskander Coin Block Explorer" },
      {
        property: "og:description",
        content:
          "Live Iskander Coin (ISK) network stats and the latest confirmed blocks. Search by block, transaction, or address.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "ISK Explorer — Iskander Coin Block Explorer" },
      {
        name: "twitter:description",
        content:
          "Live Iskander Coin (ISK) network stats and the latest confirmed blocks. Search by block, transaction, or address.",
      },

      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/2720f5d5-dcc1-4ef1-b291-553263c94c80/id-preview-25ac67f7--8d6eb6b3-b8e5-4432-97f2-2f4a5a466dad.lovable.app-1784948199440.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/2720f5d5-dcc1-4ef1-b291-553263c94c80/id-preview-25ac67f7--8d6eb6b3-b8e5-4432-97f2-2f4a5a466dad.lovable.app-1784948199440.png" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: themeScript }}
        />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        <SiteHeader />
        <main className="flex-1">
          {/* Required: nested routes render here. */}
          <Outlet />
        </main>
        <SiteFooter />
      </div>
    </QueryClientProvider>
  );
}

function SiteHeader() {
  const router = useRouter();
  const isHome = router.state.location.pathname === "/";
  return (
    <header className="border-b border-border bg-card/60 backdrop-blur sticky top-0 z-30">
      <div className="mx-auto max-w-6xl px-4 h-14 flex items-center gap-4">
        <Link to="/" className="flex items-center gap-3 shrink-0">
          <Logo />
          <span className="hidden sm:inline text-[10px] tracking-[0.18em] uppercase text-muted-foreground border-l border-border pl-3">
            Block Explorer
          </span>
        </Link>
        {!isHome && (
          <div className="flex-1 max-w-md ml-2 hidden md:block">
            <SearchBar />
          </div>
        )}
        <nav className="ml-auto flex items-center gap-4 text-sm text-muted-foreground">
          {[
            { to: "/mempool" as const, label: "Mempool" },
            { to: "/movement" as const, label: "Movement" },
            { to: "/network" as const, label: "Network" },
            { to: "/richlist" as const, label: "Richlist" },
            { to: "/markets" as const, label: "Markets" },
            { to: "/api" as const, label: "API" },
          ].map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="hover:text-foreground transition-colors hidden sm:inline"
              activeProps={{ className: "text-foreground" }}
            >
              {l.label}
            </Link>
          ))}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-border mt-16">
      <div className="mx-auto max-w-6xl px-4 py-8 grid gap-6 sm:grid-cols-4 text-xs text-muted-foreground">
        <div className="sm:col-span-2 space-y-2">
          <div className="flex items-center gap-3">
            <Logo />
          </div>
          <p className="max-w-sm">
            Part of the{" "}
            <a
              href="https://honest.money"
              target="_blank"
              rel="noreferrer"
              className="text-foreground hover:text-primary"
            >
              honest.money
            </a>{" "}
            ecosystem. Honest money, mined by individuals. 3-minute blocks. Sub-cent fees.
          </p>
          <p>
            Data from{" "}
            <a
              href="https://api.mempool.iskandercoin.com"
              target="_blank"
              rel="noreferrer"
              className="text-foreground hover:text-primary font-mono"
            >
              api.mempool.iskandercoin.com
            </a>
          </p>
        </div>
        <div className="space-y-2">
          <div className="label-eyebrow">Explore</div>
          <ul className="space-y-1.5">
            <li><Link to="/mempool" className="hover:text-foreground">Mempool</Link></li>
            <li><Link to="/movement" className="hover:text-foreground">Movement</Link></li>
            <li><Link to="/network" className="hover:text-foreground">Network peers</Link></li>
            <li><Link to="/richlist" className="hover:text-foreground">Richlist</Link></li>
            <li><Link to="/markets" className="hover:text-foreground">Markets</Link></li>
            <li><Link to="/api" className="hover:text-foreground">API</Link></li>
          </ul>
        </div>
        <div className="space-y-2">
          <div className="label-eyebrow">More</div>
          <ul className="space-y-1.5">
            <li>
              <a href="https://iskandercoin.com" target="_blank" rel="noreferrer" className="hover:text-foreground">
                iskandercoin.com
              </a>
            </li>
            <li>
              <a href="https://iskandercoin.com/build" target="_blank" rel="noreferrer" className="hover:text-foreground">
                Build on ISK
              </a>
            </li>
            <li>
              <a href="https://cryptopop.asia/api" target="_blank" rel="noreferrer" className="hover:text-foreground">
                Omni L2 docs
              </a>
            </li>
            <li><Link to="/claim" className="hover:text-foreground">Claim Address</Link></li>
            <li><Link to="/manifesto" className="hover:text-foreground">Manifesto</Link></li>
            <li><Link to="/privacy" className="hover:text-foreground">Privacy</Link></li>
            <li><Link to="/terms" className="hover:text-foreground">Terms</Link></li>

          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto max-w-6xl px-4 py-3 text-[11px] text-muted-foreground/70 font-mono flex flex-wrap justify-between gap-2">
          <span>© 2026 ISK Explorer · unofficial, community-built</span>
          <span>Honest money, mined by individuals.</span>
        </div>
      </div>
    </footer>
  );
}
