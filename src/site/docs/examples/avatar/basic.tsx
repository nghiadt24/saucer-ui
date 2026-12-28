import { Avatar } from "@/components/avatar/avatar"

const people = [{ name: "Mai Tran", role: "Owner" }, { name: "Leo Park", role: "Can edit" }]

export default function Example() {
  return (
    <ul className="flex flex-col gap-3">
      {people.map((p) => (
        <li key={p.name} className="flex items-center gap-3">
          <Avatar name={p.name} size="medium" />
          <span className="flex flex-col">
            <span className="font-medium">{p.name}</span>
            <span className="text-sm text-muted-foreground">{p.role}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}
