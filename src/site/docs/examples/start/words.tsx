import type { ReactNode } from "react"
import { en, WordsProvider } from "@/lib/words"

const words = { ...en, cancel: "Never mind", retry: "One more time" }

export function Providers({ children }: { children: ReactNode }) {
  return <WordsProvider words={words}>{children}</WordsProvider>
}
