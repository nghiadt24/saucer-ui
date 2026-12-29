import { useState, type ComponentType } from "react"
import { vi, WordsProvider } from "@/lib/words"
import type { PlanPickerProps } from "./plan-picker"

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

const images: PlanPickerProps = {
  label: "Plans", saving: "Save 20%", suggested: { id: "pro", label: "For daily work" },
  plans: [
    { id: "starter", name: "Starter", note: "For trying things out", price: { amount: "Free", note: "No card needed" } },
    { id: "pro", name: "Pro", note: "For people who make images every day", price: { month: { amount: "$20", per: "a month", note: "Paid every month" }, year: { amount: "$16", per: "a month", note: "$192 paid once a year" } } },
    { id: "studio", name: "Studio", note: "For small teams", price: { month: { amount: "$45", per: "a month", note: "Paid every month" }, year: { amount: "$36", per: "a month", note: "$432 paid once a year" } } },
  ],
  features: [
    { name: "Images a month", in: { starter: "50", pro: "2,000", studio: "6,000" } },
    { name: "Largest size", in: { starter: "1K", pro: "4K", studio: "8K" } },
    { name: "People", in: { starter: "1", pro: "1", studio: "5" } },
    { name: "Private images", in: { pro: true, studio: true } },
    { name: "Train your own style", in: { studio: true } },
  ],
}

/** Another language and currency, four plans, one without a price. */
const shop: PlanPickerProps = {
  label: "Các gói", saving: "Rẻ hơn 15%", suggested: { id: "grow", label: "Hợp cửa hàng 2 đến 5 nhân viên" }, current: "start",
  plans: [
    { id: "start", name: "Khởi đầu", note: "Bán thử trên một kênh", price: { amount: "Miễn phí" } },
    { id: "grow", name: "Cửa hàng", note: "Bán đều mỗi ngày", price: { month: { amount: "199.000 ₫", per: "mỗi tháng", note: "Trả từng tháng" }, year: { amount: "169.000 ₫", per: "mỗi tháng", note: "2.028.000 ₫ một năm" } } },
    { id: "chain", name: "Chuỗi", note: "Nhiều chi nhánh, nhiều kho", price: { month: { amount: "1.590.000 ₫", per: "mỗi tháng", note: "Trả từng tháng" }, year: { amount: "1.349.000 ₫", per: "mỗi tháng", note: "16.188.000 ₫ một năm" } } },
    { id: "big", name: "Doanh nghiệp", note: "Cần nối hệ thống riêng", price: { amount: "Liên hệ", note: "Báo giá trong ngày" }, action: "Hẹn tư vấn" },
  ],
  features: [
    { name: "Đơn hàng mỗi tháng", in: { start: "50", grow: "1.000", chain: "10.000", big: "Không giới hạn" } },
    { name: "Nhân viên", in: { start: "1", grow: "5", chain: "30", big: "Không giới hạn" } },
    { name: "Báo cáo lãi lỗ", in: { grow: true, chain: true, big: true } },
    { name: "Quản lý nhiều kho", in: { chain: true, big: true } },
  ],
}

export const states: { name: string; props: PlanPickerProps }[] = [
  { name: "Nobody signed in", props: images },
  { name: "On Pro, changing fails", props: { ...images, current: "pro", currentCycle: "month", onChoose: () => wait(500).then(() => Promise.reject(new Error("down"))) } },
  { name: "Two plans, one way to pay", props: { label: "Plans", features: images.features, plans: images.plans.slice(0, 2).map((p) => ("month" in p.price ? { ...p, price: p.price.month } : p)) } },
  { name: "One plan", props: { label: "Plans", features: images.features, plans: images.plans.slice(1, 2) } },
]

export function Live({ component: PlanPicker }: { component: ComponentType<PlanPickerProps> }) {
  const [plan, setPlan] = useState("starter")
  const [asked, setAsked] = useState<string[]>([])
  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-3">
        <PlanPicker {...images} current={plan} onChoose={async (id, cycle) => { setAsked((all) => [...all, `${id} by the ${cycle}`]); await wait(500); setPlan(id) }} />
        <output className="text-sm text-muted-foreground">Asked for: {asked.join(", ") || "nothing"}</output>
      </div>
      <WordsProvider words={vi}><PlanPicker {...shop} /></WordsProvider>
    </div>
  )
}
