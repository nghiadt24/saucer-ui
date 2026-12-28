import { Avatar } from "@/components/avatar/avatar"
import { Button } from "@/components/button/button"
import { Sheet, SheetSection } from "@/components/sheet/sheet"
import { TextField } from "@/components/text-field/text-field"

export default function Example() {
  return (
    <Sheet
      title="Mai Tran"
      description="Edit customer"
      media={<Avatar name="Mai Tran" size="medium" />}
      trigger={<Button>Edit customer</Button>}
      foot={
        <div className="flex justify-end">
          <Button tone="solid">Save</Button>
        </div>
      }
    >
      <SheetSection>
        <div className="flex flex-col gap-4">
          <TextField label="Name" defaultValue="Mai Tran" />
          <TextField label="Email" type="email" defaultValue="mai@example.com" />
          <TextField label="Notes" optional multiline />
        </div>
      </SheetSection>
    </Sheet>
  )
}
