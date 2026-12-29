import { StatChart } from "@/components/chart/chart"

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

export default function Example() {
  return (
    <div className="grid w-full max-w-xl gap-4 sm:grid-cols-2">
      <StatChart title="New customers" labels={days} values={[31, 38, 35, 44, 52, 49, 61]} change={{ text: "14% on last week", up: true, good: true }} />
      <StatChart title="Cost per run" labels={days} values={[0.041, 0.043, 0.042, 0.047, 0.046, 0.051, 0.055]} format={{ style: "currency", currency: "USD", maximumFractionDigits: 3 }} change={{ text: "8% on last week", up: true, good: false }} />
    </div>
  )
}
