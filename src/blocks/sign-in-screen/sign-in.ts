import type { ReactNode } from "react"

/** sent: the email with a link is on its way. reset: people arrive here from that link. expired: the link was used or is too old. */
export type SignInStep = "signIn" | "signUp" | "code" | "forgot" | "sent" | "reset" | "expired"

/** What your service said. Nothing means it worked. Rejecting means it could not be reached. */
export type SignInAnswer =
  | void
  /** One more step: an email with a code was sent. */
  | { next: "code" }
  /** closed: the person closed the Google window, so the screen says nothing. wait: too many tries, `seconds` counts down before another email. */
  | { problem: "wrong" | "expired" | "closed" }
  | { problem: "wait"; seconds?: number }
  /** Your own sentence, under a field or above the button. */
  | { message: string; field?: SignInField }

export type SignInField = "name" | "email" | "password" | "code"
type Reply = Promise<SignInAnswer>

export type SignInProvider = { id: string; name: string; icon?: ReactNode }

/** Requests to your own service. When one that lets people in is done, move on to your app: the button keeps waiting until this screen is gone. */
export type SignInActions = {
  onSignIn: (given: { email: string; password: string }) => Reply
  /** Leave it out when people cannot make an account themselves. */
  onSignUp?: (given: { name: string; email: string; password: string }) => Reply
  /** Checks the code. Needed when an answer says next: "code". */
  onCode?: (given: { email: string; code: string }) => Reply
  /** Sends another code. */
  onSendCode?: (email: string) => Reply
  /** Sends the link for a new password. Answer the same for an email without an account. Leave it out and there is no Forgot your password. */
  onSendLink?: (email: string) => Reply
  /** Saves the new password. Answer expired when the link no longer works. */
  onReset?: (password: string) => Reply
  /** Opens Google, GitHub or another service. */
  onProvider?: (id: string) => Reply
}
