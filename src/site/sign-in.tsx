import { Asterisk, LogOut } from "lucide-react"
import { github, google } from "@/blocks/sign-in-screen/pieces"
import { SignInScreen } from "@/blocks/sign-in-screen/sign-in-screen"
import { useDemoSignIn } from "@/blocks/sign-in-screen/use-demo-sign-in"
import { EmptyState } from "@/components/empty-state/empty-state"
import { DemoBar } from "./demo-bar"
import { Scenery } from "./scenery"

/** Nothing typed here leaves the page: no account is made and no email is sent. */
export function SignInDemo() {
  const { who, leave, actions } = useDemoSignIn()
  return (
    <>
      <DemoBar current="/sign-in" />
      <noscript><p className="px-4 py-2 text-center text-sm">Trying this page needs JavaScript: sign in, make a new account, enter a code from an email, or ask for a link to set a new password. It is a sample, so nothing you type is sent and no account is made.</p></noscript>
      <div className="h-[calc(100dvh-4rem)]">
        {who ? (
          <main className="grid h-full place-items-center p-4"><EmptyState title="You're in" note="This was a try-out: no account was made. In your app, your own first page opens here." actions={[{ id: "out", name: "Start over", icon: <LogOut />, onSelect: leave }]} /></main>
        ) : (
          <main className="h-full"><SignInScreen {...actions} brand={{ name: "Northlight", mark: <Asterisk /> }} picture={<Scenery land="clay" first className="size-full rounded-none!" />} providers={[google, github]} legal="A try-out: type anything, nothing is sent. The password “wrong” fails and the code is 123456." /></main>
        )}
      </div>
    </>
  )
}
