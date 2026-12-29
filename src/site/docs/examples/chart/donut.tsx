import { DonutChart } from "@/components/chart/chart"

export default function Example() {
  return (
    <div className="w-full max-w-xl">
      <DonutChart
        title="Cost by model"
        format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
        parts={[
          { id: "large", name: "Large model", value: 1240 },
          { id: "small", name: "Small model", value: 860 },
          { id: "images", name: "Images", value: 510 },
          { id: "speech", name: "Speech", value: 190 },
        ]}
      />
    </div>
  )
}
