import { PlanPicker, type Plan, type PlanFeature } from "@/components/plan-picker/plan-picker"

const plans: Plan[] = [
  { id: "starter", name: "Starter", note: "For trying things out", price: { amount: "Free", note: "No card needed" } },
  { id: "pro", name: "Pro", price: { month: { amount: "$20", per: "a month", note: "Paid every month" }, year: { amount: "$16", per: "a month", note: "$192 paid once a year" } } },
  { id: "studio", name: "Studio", note: "For small teams", price: { month: { amount: "$45", per: "a month", note: "Paid every month" }, year: { amount: "$36", per: "a month", note: "$432 paid once a year" } } },
]

const features: PlanFeature[] = [
  { name: "Images a month", in: { starter: "50", pro: "2,000", studio: "6,000" } },
  { name: "People", in: { starter: "1", pro: "1", studio: "5" } },
  { name: "Private images", in: { pro: true, studio: true } },
]

export default function Example() {
  return <PlanPicker className="w-full" label="Plans" plans={plans} features={features} suggested={{ id: "pro", label: "For daily work" }} saving="Save 20%" />
}
