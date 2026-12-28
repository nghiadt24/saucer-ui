import { Slider } from "@/components/slider/slider"

export default function Example() {
  return (
    <div className="w-full max-w-sm">
      <Slider label="Tone" step={5} defaultValue={60} ends={["Relaxed", "Formal"]} />
    </div>
  )
}
