import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { api } from "@/lib/isk-api";

export function SearchBar({ size = "md" }: { size?: "md" | "lg" }) {
  const navigate = useNavigate();
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = value.trim();
    if (!q) return;
    setBusy(true);
    setErr(null);
    try {
      if (/^\d+$/.test(q)) {
        const hash = await api.blockHashByHeight(parseInt(q, 10));
        await navigate({ to: "/block/$hash", params: { hash } });
        return;
      }
      if (/^[0-9a-fA-F]{64}$/.test(q)) {
        try {
          await api.block(q);
          await navigate({ to: "/block/$hash", params: { hash: q } });
          return;
        } catch {
          await api.tx(q);
          await navigate({ to: "/tx/$txid", params: { txid: q } });
          return;
        }
      }
      await api.address(q);
      await navigate({ to: "/address/$address", params: { address: q } });
    } catch {
      setErr("Not found. Try a block height, hash, txid, or address.");
    } finally {
      setBusy(false);
    }
  }

  const heightCls = size === "lg" ? "h-14 text-base" : "h-11 text-sm";

  return (
    <form onSubmit={onSubmit} className="w-full">
      <div className="flex items-stretch border border-border bg-card focus-within:border-primary transition-colors">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Search by block height, hash, txid, or address"
          className={`flex-1 bg-transparent px-4 outline-none font-mono placeholder:text-muted-foreground placeholder:font-sans placeholder:text-sm ${heightCls}`}
        />
        <button
          type="submit"
          disabled={busy}
          className={`px-5 bg-primary text-primary-foreground font-semibold disabled:opacity-60 hover:brightness-110 transition ${heightCls}`}
        >
          {busy ? "…" : "Search"}
        </button>
      </div>
      {err && <p className="mt-2 text-xs text-destructive font-mono">{err}</p>}
    </form>
  );
}