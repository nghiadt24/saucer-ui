import { cn } from "@/lib/utils"

// Three pictures drawn with tokens, for any place that has no real content yet.

/** A landscape photo drawn with tokens. It follows light and dark. */
export function Picture({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" className={cn("size-full bg-accent", className)}>
      <circle cx="116" cy="36" r="13" className="fill-card" />
      <path d="M0 84Q34 48 70 74T160 58V120H0Z" className="fill-signal/35" />
      <path d="M0 104Q46 72 92 94T160 86V120H0Z" className="fill-signal/75" />
    </svg>
  )
}

/** A page of text: a title line and a few lines of content. */
export function Page({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" className={cn("size-full bg-card", className)}>
      <rect x="18" y="20" width="64" height="12" rx="4" className="fill-signal/60" />
      <rect x="18" y="46" width="124" height="7" rx="3" className="fill-border" />
      <rect x="18" y="62" width="110" height="7" rx="3" className="fill-border" />
      <rect x="18" y="78" width="118" height="7" rx="3" className="fill-border" />
      <rect x="18" y="94" width="70" height="7" rx="3" className="fill-border" />
    </svg>
  )
}

/** A film frame with a play button. */
export function Film({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" className={cn("size-full bg-signal/25", className)}>
      <circle cx="80" cy="54" r="22" className="fill-card" />
      <path d="M74 43.500v21l17-10.500z" strokeWidth="3" strokeLinejoin="round" className="fill-signal stroke-signal" />
      <rect x="18" y="96" width="124" height="6" rx="3" className="fill-card" />
      <rect x="18" y="96" width="46" height="6" rx="3" className="fill-signal" />
    </svg>
  )
}
