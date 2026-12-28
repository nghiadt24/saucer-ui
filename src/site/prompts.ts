import { useToast } from "@/components/toast/toast"
import { origin } from "./seo"

/** Tools that read the same guide file. */
export const tools = "Claude Code, Codex, Cursor or Antigravity"
/** The line you paste to your AI. It always starts with the guide address, so the AI reads it before working. */
export const ask = (job: string) => `Read ${origin}/skill.md, then ${job}`
export const firstAsk = ask("set up Saucer UI in this project and restyle one screen with it. Ask me which screen.")

export function useCopyPrompt() {
  const toast = useToast()
  return (text: string) => navigator.clipboard.writeText(text).then(
    () => { toast({ title: "Prompt copied", detail: `Paste it into ${tools}.` }) },
    () => { toast({ tone: "error", title: "Not copied", detail: "Select the prompt and copy it by hand." }) },
  )
}
