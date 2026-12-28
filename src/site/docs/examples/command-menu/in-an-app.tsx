import { CreditCard, FileText, House, Moon, Palette, Search, Sun, Users } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/button/button"
import { CommandMenu } from "@/components/command-menu/command-menu"

export default function Example() {
  const [last, setLast] = useState("Nothing picked yet")
  const pick = (name: string) => () => setLast(`Picked: ${name}`)
  return (
    <div className="flex flex-col items-center gap-3">
      <CommandMenu
        label="Commands"
        trigger={<Button><Search aria-hidden className="size-4" />Search or run</Button>}
        groups={[
          { id: "do", name: "Common", icon: <FileText />, items: [
            { id: "invoice", name: "New invoice", icon: <FileText />, note: "Starts empty, pick the customer later", keywords: "bill", onSelect: pick("New invoice") },
            { id: "theme", name: "Change theme", icon: <Palette />, items: [
              { id: "light", name: "Light", icon: <Sun />, onSelect: pick("Light") },
              { id: "dark", name: "Dark", icon: <Moon />, keywords: "night", onSelect: pick("Dark") },
            ] },
          ] },
          { id: "go", name: "Go to", icon: <House />, items: [
            { id: "home", name: "Overview", icon: <House />, onSelect: pick("Overview") },
            { id: "customers", name: "Customers", icon: <Users />, onSelect: pick("Customers") },
            { id: "billing", name: "Plan and billing", icon: <CreditCard />, onSelect: pick("Plan and billing") },
          ] },
        ]}
      />
      <p role="status" className="text-sm text-muted-foreground">{last}</p>
    </div>
  )
}
