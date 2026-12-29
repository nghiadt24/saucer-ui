"use client"

import { Asterisk } from "lucide-react"
import { github, google } from "@/blocks/sign-in-screen/pieces"
import type { SignInAnswer } from "@/blocks/sign-in-screen/sign-in"
import { SignInScreen } from "@/blocks/sign-in-screen/sign-in-screen"

// What the server sends when something is wrong. Yours will differ: turn it into an answer in one place, here `read`.
type Trouble = { code: "bad_credentials" | "invalid_code" | "code_expired" | "token_expired" | "rate_limited" | "weak_password" | "needs_code"; message?: string; retryAfter?: number }

function read(trouble: Trouble): SignInAnswer {
  if (trouble.code === "needs_code") return { next: "code" }
  if (trouble.code === "rate_limited") return { problem: "wait", seconds: trouble.retryAfter }
  if (trouble.code === "code_expired" || trouble.code === "token_expired") return { problem: "expired" }
  if (trouble.code === "weak_password") return { message: trouble.message ?? "Choose a password that is harder to guess.", field: "password" }
  return { problem: "wrong" }
}

/** Resolves with what to say. Rejects when the server cannot be reached or breaks, and the screen offers to try again. */
async function post(path: string, body: object): Promise<SignInAnswer> {
  const answer = await fetch(`/api/auth/${path}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
  if (answer.ok) return
  if (answer.status >= 500) throw new Error(`${path} answered ${answer.status}`)
  return read(await answer.json())
}

/** Signs in, then opens the app. The button keeps waiting while the next page loads. */
async function enter(path: string, body: object) {
  const answer = await post(path, body)
  if (!answer) window.location.assign("/")
  return answer
}

/** Use it for /sign-in, and for the page the emailed link opens: pass the token from its address. */
export function SignInPage({ token, linkWorks = true }: { token?: string; linkWorks?: boolean }) {
  return (
    <div className="h-dvh">
      <SignInScreen
        brand={{ name: "Northlight", mark: <Asterisk /> }}
        picture={<img src="/sign-in.jpg" alt="" className="size-full object-cover" />}
        start={token ? (linkWorks ? "reset" : "expired") : "signIn"}
        providers={[google, github]}
        legal={<>By creating an account you agree to our <a href="/terms">terms</a>.</>}
        onSignIn={(given) => enter("sign-in", given)}
        // Answer needs_code for every email, also one that has an account, and say so in the email itself.
        onSignUp={(given) => enter("sign-up", given)}
        onCode={(given) => enter("code", given)}
        onSendCode={(email) => post("send-code", { email })}
        onSendLink={(email) => post("send-link", { email })}
        onReset={(password) => enter("reset", { token, password })}
        // Leaves the page for Google or GitHub, which send people back to your server.
        onProvider={async (id) => { window.location.assign(`/api/auth/${id}`) }}
      />
    </div>
  )
}
