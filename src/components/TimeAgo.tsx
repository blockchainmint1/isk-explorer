import { useEffect, useState } from "react";
import { timeAgo } from "@/lib/isk-api";

/**
 * Client-only relative timestamp.
 * Renders the server-computed value on first paint, then re-computes
 * every 15s on the client. `suppressHydrationWarning` covers the inevitable
 * second-or-two drift between SSR snapshot and hydration.
 */
export function TimeAgo({ unix }: { unix: number }) {
  const [label, setLabel] = useState(() => timeAgo(unix));
  useEffect(() => {
    setLabel(timeAgo(unix));
    const id = setInterval(() => setLabel(timeAgo(unix)), 15_000);
    return () => clearInterval(id);
  }, [unix]);
  return <span suppressHydrationWarning>{label}</span>;
}