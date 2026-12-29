import { useState } from "react"
import { PlanPicker, type Cycle, type Plan } from "@/components/plan-picker/plan-picker"

const plans: Plan[] = [
  { id: "team", name: "Team", note: "Up to 10 people", price: { month: { amount: "$60", per: "a month" }, year: { amount: "$50", per: "a month", note: "$600 paid once a year" } } },
  { id: "company", name: "Company", note: "Your own terms and support", price: { amount: "Let's talk" }, action: "Talk to us" },
]

const change = () => new Promise((done) => setTimeout(done, 900))

export default function Example() {
  const [mine, setMine] = useState<{ plan: string; cycle: Cycle }>({ plan: "team", cycle: "month" })
  return (
    <PlanPicker
      className="w-full"
      label="Change plan"
      plans={plans}
      features={[
        { name: "Projects", in: { team: "50", company: "Unlimited" } },
        { name: "Sign in with your own accounts", in: { company: true } },
      ]}
      current={mine.plan}
      currentCycle={mine.cycle}
      onChoose={async (plan, cycle) => {
        if (plan === "company") return
        await change()
        setMine({ plan, cycle })
      }}
    />
  )
}
