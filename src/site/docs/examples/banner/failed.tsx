import { Banner } from "@/components/banner/banner"
import { Button } from "@/components/button/button"

export default function Example() {
  return (
    <div className="w-full">
      <Banner tone="danger" title="Your card was declined" action={<Button tone="solid">Change card</Button>}>
        Your plan stays on until December 31.
      </Banner>
    </div>
  )
}
