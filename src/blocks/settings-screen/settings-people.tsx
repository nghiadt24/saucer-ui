import { UserMinus } from "lucide-react"
import { useState, type ReactNode } from "react"
import { ActionMenu } from "@/components/action-menu/action-menu"
import { Avatar } from "@/components/avatar/avatar"
import { Button } from "@/components/button/button"
import { Select } from "@/components/select/select"
import { TextField } from "@/components/text-field/text-field"
import { usePresence } from "@/lib/use-presence"
import { cn } from "@/lib/utils"
import { fits, isEmail, type Member, type Role } from "./settings"
import { Group, Tray } from "./settings-parts"
import { useJob, type SettingsState } from "./use-settings"

/** `onDraft` says whether a whole address is typed, so the bill can show its price before it is sent. */
export function MembersGroup({ state, onDraft, onPlans }: { state: SettingsState; onDraft: (ready: boolean) => void; onPlans: () => void }) {
  const { text, members, plan, seats, onInvite } = state
  const { list, drop } = usePresence(members)
  const foot = onInvite && (fits(plan, seats + 1)
    ? <Invite state={state} onDraft={onDraft} />
    : <Tray note={text.full(plan.name, plan.seats!)}><Button onClick={onPlans}>{text.seePlans}</Button></Tray>)
  return (
    <Group title={text.members} foot={foot}>
      <ul className="-my-1 flex flex-col">
        {list.map(({ item, leaving, entering }) => <Row key={item.id} leaving={leaving} entering={entering} onGone={() => drop(item.id)}><Person state={state} member={item} /></Row>)}
      </ul>
    </Group>
  )
}

/** Opens its own room when it arrives, and gives it back when it goes. */
function Row({ leaving, entering, onGone, children }: { leaving: boolean; entering: boolean; onGone: () => void; children: ReactNode }) {
  return (
    <li inert={leaving} onTransitionEnd={(e) => e.target === e.currentTarget && leaving && onGone()} className={cn("grid transition-[grid-template-rows,opacity] duration-300 ease-soft motion-reduce:duration-1", leaving ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr]", entering && "starting:grid-rows-[0fr]")}>
      <div className="min-h-0 min-w-0 overflow-clip [overflow-clip-margin:4px]">{children}</div>
    </li>
  )
}

function Person({ state, member: m }: { state: SettingsState; member: Member }) {
  const { text, onRole, onRemove } = state
  const role = state.roleOf(m)
  const fixed = m.role === "owner"
  return (
    <div className={cn("flex min-h-14 items-center gap-3 transition-opacity duration-300 motion-reduce:transition-none", state.working(`member-${m.id}`) && "opacity-40")}>
      <Avatar name={m.name} src={m.src} size="medium" />
      <div className="min-w-0 flex-1 text-sm">
        <p className="truncate font-medium">{m.name}</p>
        <p className="truncate text-muted-foreground">{m.invited ? text.pending : m.email}</p>
      </div>
      {fixed || !onRole
        ? <span className="shrink-0 px-3 text-sm text-muted-foreground">{text.roles[role]}</span>
        : <Select label={text.roleOf(m.name)} value={role} onValueChange={(next) => void state.setRole(m, next as Role)} options={(["admin", "member"] as const).map((id) => ({ id, name: text.roles[id], hint: text.roleHints[id] }))} className="shrink-0" />}
      {!fixed && onRemove && <ActionMenu label={m.name} actions={[{ id: "remove", name: m.invited ? text.takeBack : text.remove, icon: <UserMinus />, danger: true, warning: m.invited ? text.takeBackWarning : text.removeWarning(m.name), onSelect: () => void state.remove(m) }]} />}
    </div>
  )
}

function Invite({ state, onDraft }: { state: SettingsState; onDraft: (ready: boolean) => void }) {
  const { text, members, onInvite, toast } = state
  const [email, setEmail] = useState("")
  const [error, setError] = useState<string>()
  const job = useJob()
  const clean = email.trim()
  const known = (address: string) => members.find((m) => m.email.toLowerCase() === address.toLowerCase())
  const change = (next: string) => {
    setEmail(next)
    setError(undefined)
    job.clear()
    onDraft(isEmail(next.trim()) && !known(next.trim()))
  }
  const send = async () => {
    const taken = known(clean)
    if (taken) return setError(text.here(taken.name))
    if (!isEmail(clean)) return setError(text.badEmail)
    if (!(await job.run(() => onInvite?.(clean)))) return
    toast({ title: text.invited(clean) })
    change("")
  }
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); if (clean && !job.busy) void send() }} className="flex flex-wrap items-start gap-2 p-2">
      <TextField className="flex-1 basis-56" label={text.inviteLabel} type="email" autoComplete="off" readOnly={job.busy} placeholder={text.inviteExample} value={email} onValueChange={change} error={job.failed ? text.inviteFailed : error} />
      <Button type="submit" tone="solid" busy={job.busy} disabled={!clean} className="mt-7">{text.invite}</Button>
    </form>
  )
}

export function ProfileGroup({ state }: { state: SettingsState }) {
  const { text, profile, onProfile, toast } = state
  /** Only what was typed. Untouched, the form follows the app. */
  const [edit, setEdit] = useState<{ name: string; email: string } | null>(null)
  const [left, setLeft] = useState(false)
  const job = useJob()
  const form = edit ?? profile
  const clean = { name: form.name.trim(), email: form.email.trim() }
  const changed = clean.name !== profile.name || clean.email !== profile.email
  const right = !!clean.name && isEmail(clean.email)
  const type = (next: Partial<typeof clean>) => { job.clear(); setEdit({ name: form.name, email: form.email, ...next }) }
  const undo = () => { setEdit(null); setLeft(false); job.clear() }
  const save = async () => {
    if (!(await job.run(() => onProfile?.({ ...profile, ...clean })))) return
    toast({ title: text.saved })
    undo()
  }
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); setLeft(true); if (changed && right && !job.busy) void save() }}>
      <Group title={text.profile} foot={onProfile && (
        <Tray failed={job.failed && text.saveFailed}>
          {edit && changed && <Button onClick={undo} disabled={job.busy}>{text.undo}</Button>}
          <Button type="submit" tone="solid" busy={job.busy} disabled={!changed || !right}>{text.save}</Button>
        </Tray>
      )}>
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3"><Avatar name={clean.name || profile.name} src={profile.src} size="medium" /><div className="min-w-0"><p className="truncate font-medium">{clean.name || profile.name}</p><p className="truncate text-sm text-muted-foreground">{state.workspace}</p></div></div>
          <TextField label={text.name} autoComplete="name" disabled={!onProfile} readOnly={job.busy} value={form.name} onValueChange={(name) => type({ name })} onBlur={() => setLeft(true)} error={left && !clean.name ? text.noName : undefined} />
          <TextField label={text.email} type="email" autoComplete="email" disabled={!onProfile} readOnly={job.busy} value={form.email} onValueChange={(email) => type({ email })} onBlur={() => setLeft(true)} error={left && !isEmail(clean.email) ? text.badEmail : undefined} />
        </div>
      </Group>
    </form>
  )
}
