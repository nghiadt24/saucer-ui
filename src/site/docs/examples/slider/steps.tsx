import { Slider } from "@/components/slider/slider"

export default function Example() {
  return (
    <div className="w-full max-w-sm">
      <Slider label="Images" min={1} max={4} defaultValue={3} format={(n) => `${n} ${n === 1 ? "image" : "images"}`} />
    </div>
  )
}
