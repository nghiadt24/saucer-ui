import { Tabs } from "@/components/tabs/tabs"

export default function Example() {
  return (
    <Tabs
      className="w-full"
      label="Week"
      items={[
        { id: "today", name: "Today", count: 2, content: <p>Pick the cover, then send the brief.</p> },
        { id: "next", name: "Next", content: <p>Print proofs arrive on Thursday.</p> },
        { id: "done", name: "Done", content: <p>The stall plan was approved.</p> },
      ]}
    />
  )
}
