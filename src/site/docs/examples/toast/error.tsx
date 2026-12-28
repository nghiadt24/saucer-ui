import { Button } from "@/components/button/button"
import { useToast } from "@/components/toast/toast"

const send = () => new Promise((done) => setTimeout(done, 800))

export default function Example() {
  const toast = useToast()
  return (
    <Button
      onClick={() =>
        toast({
          tone: "error",
          title: "Invite not sent",
          detail: "Check your connection.",
          action: {
            label: "Try again",
            onClick: async () => {
              await send()
              return { title: "Invite sent" }
            },
          },
        })
      }
    >
      Show an error
    </Button>
  )
}
