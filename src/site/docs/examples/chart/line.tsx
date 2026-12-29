import { Chart } from "@/components/chart/chart"

export default function Example() {
  return (
    <div className="w-full max-w-2xl">
      <Chart
        title="Runs"
        change={{ text: "18% on last week", up: true, good: true }}
        labels={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]}
        series={[
          { id: "chat", name: "Chat", values: [2410, 2680, 2590, 3020, 3340, 2870, 3110] },
          { id: "images", name: "Images", values: [1320, 1280, 1540, 1490, 1760, 1930, 1880] },
          { id: "voice", name: "Voice", values: [410, 460, 520, 480, 610, 590, 640] },
        ]}
      />
    </div>
  )
}
