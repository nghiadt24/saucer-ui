import { Tabs } from "@/components/tabs/tabs"

export default function Example() {
  return (
    <Tabs
      className="w-full"
      variant="line"
      label="Project"
      items={[
        { id: "files", name: "Files", content: <p>24 files, newest first.</p> },
        { id: "people", name: "People", count: 3, content: <p>Mai, Leo and Ana can edit.</p> },
        { id: "settings", name: "Settings", content: <p>Name, link and access.</p> },
      ]}
    />
  )
}
