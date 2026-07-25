export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark className="size-6" />
      <span className="font-semibold tracking-tight text-base leading-none">
        <span className="text-foreground">Iskander</span>
        <span className="text-primary">Coin</span>
      </span>
    </span>
  );
}

export function LogoMark({ className = "" }: { className?: string }) {
  // Stylized ISK sunburst / diamond mark

  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M16 2 L20 13 L30 16 L20 19 L16 30 L12 19 L2 16 L12 13 Z"
        fill="currentColor"
        className="text-primary"
      />
      <path
        d="M16 9 L17.6 14.4 L23 16 L17.6 17.6 L16 23 L14.4 17.6 L9 16 L14.4 14.4 Z"
        fill="currentColor"
        className="text-background"
        opacity="0.85"
      />
    </svg>
  );
}