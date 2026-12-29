import { useState } from "react"
import type { SignInActions, SignInAnswer } from "./sign-in"

const soon = <T extends SignInAnswer>(answer: T) => new Promise<T>((done) => setTimeout(() => done(answer), 700))

/** Pretends to be a service so the screen works right away. No account is made and nothing is sent. Replace it with your own requests.
 * The password "wrong" does not match. The code 123456 is right and 000000 has expired. */
export function useDemoSignIn() {
  const [who, setWho] = useState("")
  const enter = async (name: string) => { await soon(undefined); setWho(name) }
  const actions: SignInActions = {
    onSignIn: ({ email, password }) => (password === "wrong" ? soon({ problem: "wrong" }) : enter(email)),
    onSignUp: () => soon({ next: "code" }),
    onCode: ({ email, code }) => (code === "123456" ? enter(email) : soon({ problem: code === "000000" ? "expired" : "wrong" })),
    onSendCode: () => soon(undefined),
    onSendLink: () => soon(undefined),
    onReset: () => enter("you"),
    onProvider: (id) => enter(`your ${id === "google" ? "Google" : "GitHub"} account`),
  }
  return { who, leave: () => setWho(""), actions }
}
