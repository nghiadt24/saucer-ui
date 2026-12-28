import { DataTable } from "@/components/data-table/data-table"

const runs = [
  { id: "1", name: "Tea hills at sunrise", model: "Fine", credits: 4 },
  { id: "2", name: "Perfume on wet stone", model: "Fast", credits: 1 },
  { id: "3", name: "Autumn fair poster", model: "Fine", credits: 12 },
]

export default function Example() {
  return (
    <div className="w-full">
      <DataTable
        label="Runs"
        searchLabel="Search runs"
        rows={runs}
        nameOf={(r) => r.name}
        columns={[
          { id: "name", name: "Prompt", sort: (r) => r.name, cell: (r) => <span className="truncate font-medium">{r.name}</span> },
          { id: "model", name: "Model", width: 6, roomy: true, cell: (r) => r.model },
          { id: "credits", name: "Credits", width: 6, end: true, sort: (r) => r.credits, cell: (r) => r.credits },
        ]}
      />
    </div>
  )
}
