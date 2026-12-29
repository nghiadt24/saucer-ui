import { Chart } from "@/components/chart/chart"

export default function Example() {
  return (
    <div className="w-full max-w-2xl">
      <Chart
        kind="bar"
        title="Profit"
        format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
        labels={["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"]}
        series={[{ id: "profit", name: "Profit", values: [-1800, -900, 400, 900, -300, 1500, 2100, 2600] }]}
      />
    </div>
  )
}
