import { Check, Copy } from "lucide-react"
import { useEffect, useState, type ReactNode } from "react"
import { IconButton } from "@/components/icon-button/icon-button"
import { cn } from "@/lib/utils"

const PARTS = /(\/\/.*|"[^"\n]*"|\b(?:import|from|export|default|function|const|return|type|async|await|new)\b)/g

/** Only two colours: strings stand out, keywords step back. Enough to read without a highlighting library. */
const tint = (source: string) => source.split(PARTS).map((part, i) =>
  i % 2 ? <span key={i} className={part.startsWith("\"") ? "text-signal-ink" : "text-muted-foreground"}>{part}</span> : part)

export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1800)
    return () => clearTimeout(timer)
  }, [copied])
  return (
    <>
      <IconButton aria-label="Copy code" onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true), () => {})} className="cursor-pointer">
        <span key={String(copied)} className="transition duration-350 ease-spring starting:scale-50 starting:opacity-0 motion-reduce:transition-none">{copied ? <Check aria-hidden /> : <Copy aria-hidden />}</span>
      </IconButton>
      <span role="status" className="sr-only">{copied ? "Copied" : ""}</span>
    </>
  )
}

/** A frame that scrolls has to be reachable by keyboard. */
function Source({ code, label, className }: { code: string; label: string; className?: string }) {
  return <pre tabIndex={0} role="region" aria-label={label} className={cn("overflow-auto rounded-field font-mono text-sm leading-6 outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}><code>{tint(code)}</code></pre>
}

/** A command or snippet on its own. Named after its first line, so screen readers can tell the frames apart. */
export function Snippet({ code, title }: { code: string; title?: string }) {
  return (
    <div className="flex items-start gap-2 rounded-tray border bg-muted p-1.5">
      <Source code={code} label={title ? `Code for ${title}` : `Code: ${code.split("\n")[0]}`} className="min-w-0 flex-1 px-3.5 py-2" />
      <CopyButton text={code} />
    </div>
  )
}

/** A prompt to paste to an AI. It is prose, so it wraps and is not coloured like code. */
export function Prompt({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-2 rounded-tray border bg-muted p-1.5">
      <p className="min-w-0 flex-1 px-3.5 py-2 leading-6 wrap-anywhere">{text}</p>
      <CopyButton text={text} />
    </div>
  )
}

/** A sheet to look at, a tray to get the code: built like every block in the kit. */
export function Example({ code, title, children }: { code: string; title: string; children: ReactNode }) {
  return (
    <div data-example className="rounded-tray border bg-muted p-1">
      <div className="grid min-h-64 place-items-center rounded-field bg-card p-5 text-card-foreground shadow-1 sm:p-10">
        <div className="flex w-full min-w-0 justify-center">{children}</div>
      </div>
      <div className="flex items-start gap-2 p-1">
        <Source code={code} label={`Code for ${title}`} className="max-h-96 min-w-0 flex-1 px-4 py-3" />
        <CopyButton text={code} />
      </div>
    </div>
  )
}
