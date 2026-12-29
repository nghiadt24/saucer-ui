import { ArrowLeft, CircleAlert } from "lucide-react"
import type { ReactNode, RefObject } from "react"
import { Button } from "@/components/button/button"
import { CodeField } from "@/components/code-field/code-field"
import { Tabs } from "@/components/tabs/tabs"
import { TextField } from "@/components/text-field/text-field"
import { Reveal } from "@/lib/reveal"
import { cn } from "@/lib/utils"
import { PasswordField, Steps, TextButton } from "./pieces"
import type { SignInActions, SignInProvider, SignInStep } from "./sign-in"
import { en, type SignInText } from "./text"
import { useSignIn, type SignInFlow } from "./use-sign-in"

export type SignInScreenProps = SignInActions & {
  /** The name and mark of your app. */
  brand: { name: string; mark?: ReactNode }
  /** Fills one side, or a strip on top on a phone. Any picture that covers its frame. Without it the form stands in the middle. */
  picture?: ReactNode
  /** Where to start. Use reset and expired on the page that the emailed link opens. */
  start?: SignInStep
  /** Runs on every change of step, for example to change the address. */
  onStep?: (step: SignInStep) => void
  /** The email, if you know it already. */
  email?: string
  /** `google` and `github` are in pieces.tsx. */
  providers?: SignInProvider[]
  /** A line under the form for new accounts, such as links to your terms. */
  legal?: ReactNode
  /** The shortest new password you accept. */
  minPassword?: number
  /** Seconds before another email can be sent. */
  resendAfter?: number
  text?: Partial<SignInText>
}

/** The picture moves a little with every step, as if you turned your head. */
const look: Record<SignInStep, string> = { signIn: "translate-x-[4%]", signUp: "-translate-x-[4%]", code: "-translate-x-[4%] scale-125", forgot: "translate-x-[4%] scale-125", expired: "translate-x-[4%] scale-125", sent: "scale-125", reset: "scale-125" }

/** Signing in, new accounts, codes and forgotten passwords, in one place. Place it in a frame with a height. */
export function SignInScreen({ brand, picture, start = "signIn", email = "", providers = [], legal, minPassword = 8, resendAfter = 30, onStep, text: own, ...actions }: SignInScreenProps) {
  const text = { ...en, ...own }
  const { formRef, ...flow } = useSignIn({ ...actions, step: start, email, minPassword, resendAfter, onStep, text })
  const { step } = flow
  const doors = step === "signIn" || step === "signUp"
  const form = <Form {...{ formRef, flow, text, minPassword, legal }} providers={actions.onProvider ? providers : []} canForget={!!actions.onSendLink} canResend={step !== "code" || !!actions.onSendCode} />
  return (
    <div className="@container h-full bg-card text-card-foreground">
      <div className={cn("h-full overflow-y-auto", picture && "@4xl:grid @4xl:grid-cols-2 @4xl:overflow-hidden")}>
        {picture && (
          <div className="p-2 pb-0 @4xl:order-last @4xl:min-h-0 @4xl:pb-2 @4xl:pl-0">
            <div className="h-24 overflow-hidden rounded-field @xl:h-44 @4xl:h-full">
              <div className={cn("size-full scale-110 transition duration-700 ease-soft motion-reduce:transition-none", look[step])}>{picture}</div>
            </div>
          </div>
        )}
        <div className={cn("px-4 py-6 @xl:px-10 @xl:py-8", picture && "@4xl:min-h-0 @4xl:overflow-y-auto")}>
          <p className={cn("flex items-center gap-2 font-semibold [&_svg]:size-6", !picture && "mx-auto max-w-sm")}>{brand.mark && <span aria-hidden>{brand.mark}</span>}{brand.name}</p>
          <div className={cn("mx-auto max-w-sm pt-8", picture ? "@4xl:pt-20" : "@4xl:pt-12")}>
            <Steps step={doors ? "doors" : step} back={flow.back}>
              {doors && actions.onSignUp ? (
                <Tabs label={text.either} value={step} onValueChange={(id) => flow.go(id as SignInStep)} items={(["signIn", "signUp"] as const).map((id) => ({ id, name: text.buttons[id], content: form }))} />
              ) : (
                <>
                  {!doors && <div className="pb-4"><Button onClick={flow.leave}><ArrowLeft aria-hidden className="size-4" />{text.back}</Button></div>}
                  {form}
                </>
              )}
            </Steps>
          </div>
        </div>
      </div>
    </div>
  )
}

type FormProps = { formRef: RefObject<HTMLFormElement | null>; flow: Omit<SignInFlow, "formRef">; text: SignInText; providers: SignInProvider[]; canForget: boolean; canResend: boolean; minPassword: number; legal?: ReactNode }

function Form({ formRef, flow, text, providers, canForget, canResend, minPassword, legal }: FormProps) {
  const { step, typed, errors, busy, left, set } = flow
  const doors = step === "signIn" || step === "signUp", fresh = step === "signUp" || step === "reset"
  const address = <b className="font-medium break-all text-foreground">{typed.email.trim()}</b>
  const note = step === "code" ? <>{text.codeNote[0]}{address}{text.codeNote[1]}</>
    : step === "sent" ? <>{text.sentNote[0]}{address}{text.sentNote[1]}</>
    : step === "forgot" ? text.forgotNote : step === "expired" ? text.expiredNote : step === "reset" && typed.email ? address : null
  return (
    <form ref={formRef} noValidate onSubmit={(e) => { e.preventDefault(); flow.submit() }}>
      <h1 tabIndex={-1} className="text-3xl font-semibold tracking-tight text-balance outline-none">{text.titles[step]}</h1>
      {note && <p className="pt-1.5 text-pretty text-muted-foreground">{note}</p>}
      {step !== "sent" && (
        <div className="flex flex-col gap-4 pt-6">
          {step === "signUp" && <TextField label={text.name} name="name" autoComplete="name" value={typed.name} error={errors.name} onValueChange={set("name")} />}
          {(doors || step === "forgot" || step === "expired") && <TextField label={text.email} name="email" type="email" inputMode="email" autoComplete={step === "signIn" ? "username" : "email"} autoCapitalize="none" spellCheck={false} value={typed.email} error={errors.email} onValueChange={set("email")} />}
          {/* Tells a password manager whose new password this is. */}
          {step === "reset" && typed.email && <input hidden readOnly type="email" name="email" autoComplete="username" value={typed.email} />}
          {(doors || fresh) && <PasswordField show={text.showPassword} name="password" label={step === "reset" ? text.newPassword : text.password} autoComplete={fresh ? "new-password" : "current-password"} hint={fresh ? text.passwordHint(minPassword) : undefined} value={typed.password} error={errors.password} onValueChange={set("password")} />}
          {step === "code" && <CodeField label={text.code} name="code" value={typed.code} error={errors.code} busy={busy === "main"} onValueChange={set("code")} onComplete={flow.check} />}
        </div>
      )}
      <div role="status" className="text-sm text-destructive"><Reveal open={!!flow.notice}><p className="flex gap-2 pt-4 text-pretty"><CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />{flow.notice}</p></Reveal></div>
      <div className="flex min-h-10 flex-wrap items-center gap-x-5 gap-y-3 pt-5">
        {step !== "sent" && <Button type="submit" tone="solid" busy={busy === "main"}>{text.buttons[step]}</Button>}
        {step === "signIn" && canForget && <TextButton onClick={() => flow.go("forgot")}>{text.forgot}</TextButton>}
        {(step === "code" || step === "sent") && canResend && <TextButton disabled={!!left || !!busy} onClick={flow.again}>{left ? text.againIn(left) : text.again}</TextButton>}
      </div>
      {doors && !!providers.length && (
        <>
          <p className="flex items-center gap-3 py-5 text-sm text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">{text.or}</p>
          <div className="grid grid-cols-2 gap-2">
            {providers.map((p) => <Button key={p.id} busy={busy === p.id} onClick={() => flow.provider(p.id)} className="last:odd:col-span-2">{p.icon}{p.name}</Button>)}
          </div>
        </>
      )}
      {step === "signUp" && legal && <p className="pt-5 text-sm text-pretty text-muted-foreground [&_a]:rounded-lg [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4">{legal}</p>}
    </form>
  )
}
