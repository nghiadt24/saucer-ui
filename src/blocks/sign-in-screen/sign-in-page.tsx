"use client"

import { Asterisk, LogOut } from "lucide-react"
import { EmptyState } from "@/components/empty-state/empty-state"
import { Picture } from "@/lib/pictures"
import { github, google } from "./pieces"
import { SignInScreen } from "./sign-in-screen"
import { useDemoSignIn } from "./use-demo-sign-in"

/** The page works right away and signs nobody in. To connect a real service, replace `useDemoSignIn`, and take people to your app instead of showing who came in. `h-dvh` is the whole window: under your own header use `min-h-0 flex-1` in a column that has a height. */
export function SignInPage() {
  const { who, leave, actions } = useDemoSignIn()
  if (who) return <div className="grid h-dvh place-items-center p-4"><EmptyState title="You're in" note={`Signed in with ${who}. Your app starts here.`} actions={[{ id: "out", name: "Sign out", icon: <LogOut />, onSelect: leave }]} /></div>
  return <div className="h-dvh"><SignInScreen {...actions} brand={{ name: "Northlight", mark: <Asterisk /> }} picture={<Picture />} providers={[google, github]} /></div>
}
