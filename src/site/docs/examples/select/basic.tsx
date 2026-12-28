import { Select } from "@/components/select/select"

export default function Example() {
  return (
    <Select
      label="Role"
      defaultValue="editor"
      options={[
        { id: "viewer", name: "Viewer" },
        { id: "editor", name: "Editor" },
        { id: "owner", name: "Owner" },
      ]}
    />
  )
}
