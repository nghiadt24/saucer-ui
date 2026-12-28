import { useState } from "react"
import { Checkbox } from "@/components/checkbox/checkbox"

const files = ["Cover.png", "Brief.pdf", "Prices.csv"]

export default function Example() {
  const [picked, setPicked] = useState(["Cover.png"])
  const all = picked.length === files.length
  return (
    <div className="flex flex-col">
      <Checkbox
        label="All files"
        checked={all}
        partial={picked.length > 0 && !all}
        onCheckedChange={(on) => setPicked(on ? files : [])}
      />
      <div className="flex flex-col pl-7">
        {files.map((file) => (
          <Checkbox
            key={file}
            label={file}
            checked={picked.includes(file)}
            onCheckedChange={(on) => setPicked(on ? [...picked, file] : picked.filter((f) => f !== file))}
          />
        ))}
      </div>
    </div>
  )
}
