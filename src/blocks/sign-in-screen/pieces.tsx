import { Eye, EyeOff } from "lucide-react"
import { useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react"
import { TextField, type TextFieldProps } from "@/components/text-field/text-field"
import { press } from "@/lib/motion"
import { cn } from "@/lib/utils"
import type { SignInProvider } from "./sign-in"

/** Changes the height to that of the next step. The step slides in and its first field takes the cursor. */
export function Steps({ step, back, children }: { step: string; back: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const last = useRef({ step, height: 0 })
  useLayoutEffect(() => {
    const box = ref.current!, height = box.offsetHeight
    if (last.current.step !== step) {
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) box.animate({ height: [`${last.current.height}px`, `${height}px`] }, { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" })
      const target = box.querySelector<HTMLElement>("input:not([hidden])") ?? box.querySelector<HTMLElement>("h1")
      target?.focus({ preventScroll: true })
    }
    last.current = { step, height }
    const watch = new ResizeObserver(() => { if (!box.getAnimations().length) last.current.height = box.offsetHeight })
    watch.observe(box)
    return () => watch.disconnect()
  }, [step])
  return (
    <div ref={ref} className="overflow-clip [overflow-clip-margin:6px]">
      <div key={step} className={cn("transition duration-300 ease-soft motion-reduce:transition-none starting:opacity-0", back ? "starting:-translate-x-8" : "starting:translate-x-8")}>{children}</div>
    </div>
  )
}

export function PasswordField({ show, ...props }: Omit<TextFieldProps, "type" | "end"> & { /** Name of the button that shows the password. */ show: string }) {
  const [shown, setShown] = useState(false)
  const Icon = shown ? EyeOff : Eye
  return (
    <TextField
      {...props} type={shown ? "text" : "password"} spellCheck={false} autoCapitalize="none"
      end={<button type="button" aria-label={show} aria-pressed={shown} onClick={() => setShown(!shown)} className={cn(press, "-mr-2 grid size-8 cursor-pointer place-items-center rounded-lg outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring")}><Icon aria-hidden className="size-4" /></button>}
    />
  )
}

export const TextButton = ({ className, ...props }: ComponentProps<"button">) => (
  <button type="button" className={cn("cursor-pointer rounded-lg text-sm font-medium tabular-nums underline decoration-input underline-offset-4 outline-none transition-colors duration-150 hover:decoration-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:text-muted-foreground disabled:no-underline motion-reduce:transition-none", className)} {...props} />
)

const mark = (path: string) => <svg aria-hidden viewBox="0 0 24 24" className="size-4 fill-current"><path d={path} /></svg>
export const google: SignInProvider = { id: "google", name: "Google", icon: mark("M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z") }
export const github: SignInProvider = { id: "github", name: "GitHub", icon: mark("M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12") }
