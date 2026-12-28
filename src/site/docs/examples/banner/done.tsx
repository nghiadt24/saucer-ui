import { Banner } from "@/components/banner/banner"

export default function Example() {
  return (
    <div className="w-full">
      <Banner tone="success" title="claystudio.com is live" onClose={() => {}}>
        Visitors at this address now see your store.
      </Banner>
    </div>
  )
}
