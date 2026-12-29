import { Asterisk, Store } from "lucide-react"
import { github, google } from "@/blocks/sign-in-screen/pieces"
import type { SignInStep } from "@/blocks/sign-in-screen/sign-in"
import { SignInScreen } from "@/blocks/sign-in-screen/sign-in-screen"
import { vi as viText } from "@/blocks/sign-in-screen/text"
import { useDemoSignIn } from "@/blocks/sign-in-screen/use-demo-sign-in"
import { Picture } from "@/lib/pictures"
import { vi, WordsProvider } from "@/lib/words"

export const title = "Sign-in screen"
/** Offline: nothing gets through. Plain: no picture, no new accounts, no forgotten passwords, one other way in, in Vietnamese. */
export const options = [{ key: "signIn", name: "Sign in" }, { key: "signUp", name: "New account" }, { key: "code", name: "Code" }, { key: "forgot", name: "Forgot" }, { key: "sent", name: "Link sent" }, { key: "reset", name: "New password" }, { key: "expired", name: "Old link" }, { key: "offline", name: "Offline" }, { key: "plain", name: "Plain" }]

export default function Screen({ option }: { option: string }) {
  return <div data-state="Sign-in screen" className="h-[calc(100dvh-4rem)]">{option === "plain" ? <Plain /> : <Whole key={option} option={option} />}</div>
}

function Whole({ option }: { option: string }) {
  const { who, leave, actions } = useDemoSignIn()
  const down = () => new Promise<never>((_, fail) => setTimeout(() => fail(new Error("offline")), 500))
  if (who) return <p className="p-8">In as {who}. <button type="button" className="underline" onClick={leave}>Leave</button></p>
  return (
    <SignInScreen
      {...actions} {...(option === "offline" && { onSignIn: down, onSendLink: down })}
      // Closing the Google window is not a mistake, so the screen says nothing about it.
      onProvider={async (id) => { await new Promise((done) => setTimeout(done, 500)); return id === "google" ? { problem: "closed" } : { message: "GitHub is not answering. Try your email instead." } }}
      brand={{ name: "Northlight", mark: <Asterisk /> }} picture={<Picture />} providers={[google, github]} legal={<>By creating an account you agree to our <a href="#sign-in-screen/signUp/light">terms</a>.</>}
      start={option === "offline" ? "signIn" : (option as SignInStep)} email={["code", "sent", "reset"].includes(option) ? "mia.alvarez@example.com" : ""}
    />
  )
}

function Plain() {
  const { actions } = useDemoSignIn()
  return <WordsProvider words={vi}><SignInScreen onSignIn={actions.onSignIn} onProvider={actions.onProvider} providers={[google]} brand={{ name: "Gốm Bát Tràng", mark: <Store /> }} text={viText} /></WordsProvider>
}
