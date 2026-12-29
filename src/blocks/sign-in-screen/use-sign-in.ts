import { useEffect, useRef, useState } from "react"
import { useWords } from "@/lib/words"
import type { SignInActions, SignInAnswer, SignInField, SignInStep } from "./sign-in"
import type { SignInText } from "./text"

const order: SignInStep[] = ["signIn", "signUp", "forgot", "expired", "code", "sent", "reset"]
const isEmail = (text: string) => /^\S+@\S+\.\S+$/.test(text)

type Options = SignInActions & { step: SignInStep; email: string; minPassword: number; resendAfter: number; onStep?: (step: SignInStep) => void; text: SignInText }

/** The steps, what was typed and one request at a time. */
export function useSignIn({ step: first, email: known, minPassword, resendAfter, onStep, text, ...on }: Options) {
  const words = useWords()
  const [{ step, back, from }, setAt] = useState<{ step: SignInStep; back: boolean; from: SignInStep }>({ step: first, back: false, from: "signIn" })
  const [typed, setTyped] = useState<Record<SignInField, string>>({ name: "", email: known, password: "", code: "" })
  const [errors, setErrors] = useState<Partial<Record<SignInField, string>>>({})
  const [notice, setNotice] = useState("")
  const [busy, setBusy] = useState("")
  const [left, setLeft] = useState(0)
  const formRef = useRef<HTMLFormElement>(null)
  /** The request that may still answer. Leaving the step drops it. */
  const out = useRef(0)
  const waiting = useRef(false)

  useEffect(() => {
    if (!left) return
    const timer = setTimeout(() => setLeft(left - 1), 1000)
    return () => clearTimeout(timer)
  }, [left])

  const go = (next: SignInStep) => {
    out.current++
    waiting.current = false
    setBusy(""); setErrors({}); setNotice("")
    setTyped((t) => ({ ...t, password: "", code: "" }))
    setAt({ step: next, back: order.indexOf(next) < order.indexOf(step), from: step })
    onStep?.(next)
  }
  const fail = (wrong: typeof errors) => {
    setErrors(wrong)
    // The field turns invalid with the next paint, then takes the cursor.
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>("input[aria-invalid=true]")?.focus())
  }

  /** `then` runs when it worked. Without it the person is in, and the button waits for the app to take over. */
  const ask = async (id: string, request: (() => Promise<SignInAnswer>) | undefined, then?: () => void) => {
    if (!request || waiting.current) return
    const mine = ++out.current
    waiting.current = true
    setBusy(id); setErrors({}); setNotice("")
    let answer: SignInAnswer | "down"
    try { answer = await request() } catch { answer = "down" }
    if (mine !== out.current) return
    if (!answer && !then) return
    waiting.current = false
    setBusy("")
    if (!answer) return then?.()
    if (answer === "down") return setNotice(words.failed)
    if ("next" in answer) { setLeft(resendAfter); return go("code") }
    if ("message" in answer) return answer.field ? fail({ [answer.field]: answer.message }) : setNotice(answer.message)
    if (answer.problem === "closed") return
    if (answer.problem === "wait") { if (id === "again") setLeft(answer.seconds ?? resendAfter); return setNotice(text.wait) }
    if (step === "code") return fail({ code: answer.problem === "expired" ? text.oldCode : text.wrongCode })
    if (step === "signIn" && id === "main") return fail({ password: text.wrongPair })
    if (step === "reset" && answer.problem === "expired") return go("expired")
    setNotice(words.failed)
  }

  const email = typed.email.trim()
  const link = on.onSendLink && (() => on.onSendLink!(email))
  const check = (code: string) => (code.length < 6 ? fail({ code: text.shortCode }) : void ask("main", on.onCode && (() => on.onCode!({ email, code }))))
  const submit = () => {
    const { password } = typed, name = typed.name.trim(), wrong: typeof errors = {}
    if (step === "sent") return
    if (step === "code") return check(typed.code)
    if (step === "signUp" && !name) wrong.name = text.noName
    if (step !== "reset" && !isEmail(email)) wrong.email = text.noEmail
    if (step === "signIn" && !password) wrong.password = text.noPassword
    if ((step === "signUp" || step === "reset") && password.length < minPassword) wrong.password = text.shortPassword(minPassword)
    if (Object.keys(wrong).length) return fail(wrong)
    if (step === "signIn") void ask("main", () => on.onSignIn({ email, password }))
    else if (step === "signUp") void ask("main", on.onSignUp && (() => on.onSignUp!({ name, email, password })))
    else if (step === "reset") void ask("main", on.onReset && (() => on.onReset!(password)))
    else void ask("main", link, () => { setLeft(resendAfter); go("sent") })
  }
  return {
    step, back, typed, errors, notice, busy, left, formRef, go, submit, check,
    /** Back to where the code or the link was asked for. */
    leave: () => go(step === "code" && from === "signUp" ? "signUp" : "signIn"),
    set: (field: SignInField) => (value: string) => { setTyped((t) => ({ ...t, [field]: value })); setErrors((e) => ({ ...e, [field]: undefined })) },
    again: () => void ask("again", step === "code" ? on.onSendCode && (() => on.onSendCode!(email)) : link, () => { setLeft(resendAfter); setTyped((t) => ({ ...t, code: "" })) }),
    provider: (id: string) => void ask(id, on.onProvider && (() => on.onProvider!(id))),
  }
}
export type SignInFlow = ReturnType<typeof useSignIn>
