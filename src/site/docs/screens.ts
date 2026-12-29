import customer from "@/blocks/customers-screen/customer.ts?raw"
import customersProps from "@/blocks/customers-screen/use-customers.ts?raw"
import thread from "@/blocks/chat-screen/thread.ts?raw"
import dashboard from "@/blocks/dashboard-screen/dashboard.ts?raw"
import dashboardProps from "@/blocks/dashboard-screen/dashboard-screen.tsx?raw"
import image from "@/blocks/image-screen/image.ts?raw"
import project from "@/blocks/projects-screen/project.ts?raw"
import projectsProps from "@/blocks/projects-screen/projects-screen.tsx?raw"
import settings from "@/blocks/settings-screen/settings.ts?raw"
import signIn from "@/blocks/sign-in-screen/sign-in.ts?raw"
import signInProps from "@/blocks/sign-in-screen/sign-in-screen.tsx?raw"
import settingsProps from "@/blocks/settings-screen/use-settings.ts?raw"
import { brand, origin, register } from "../seo"
import chatCode from "./screens/chat.tsx?raw"
import customersCode from "./screens/customers.tsx?raw"
import dashboardCode from "./screens/dashboard.tsx?raw"
import settingsCode from "./screens/settings.tsx?raw"
import signInCode from "./screens/sign-in.tsx?raw"

type Screen = { id: string; name: string; does: string; page: string; demo: string; hook: string; live: string; types: [file: string, source: string][]; code?: string; know: string[] }

const fills = "The page file uses `h-dvh`, the whole window. Under your own header, give the screen what is left instead: a column with `h-dvh flex flex-col`, and `min-h-0 flex-1` around the screen."
const words = "`text` takes only the words you change. Words shared by every component, such as Try again or the question \"Archive 1 item?\", are in `lib/words.tsx`: wrap the app in `<WordsProvider words={{ ...en, retry: \"…\" }}>`."

/** The finished screens, in the order the guide lists them. */
export const screens: Screen[] = [
  {
    id: "projects-screen", name: "Projects screen", does: "Projects with search, filters, trash and undo", page: "ProjectsPage", demo: "useDemoProjects", hook: "use-demo-projects.ts", live: "/projects",
    types: [["project.ts", project], ["projects-screen.tsx", projectsProps]],
    know: ["`text` replaces every word at once: pass `{ ...en, … }` with `en` from `text.ts`.", "It is as tall as its content and scrolls with the page."],
  },
  {
    id: "customers-screen", name: "Customers screen", does: "A customer table with details beside it, invoices and reminders", page: "CustomersPage", demo: "useDemoCustomers", hook: "use-demo-customers.ts", live: "/customers",
    types: [["customer.ts", customer], ["use-customers.ts", customersProps]], code: customersCode,
    know: [
      "Leave out `onCreate`, `onEdit`, `onRemove`, `onRemind` or `onExport` and its buttons are not there. Do not pass one that does nothing.",
      "`onExport` gets the picked customers. The file is yours to make.",
      "The statuses are `trial`, `active`, `late` and `ended`. Map yours onto them and rename them with `text={{ states: { … } }}`. To add one, edit the type, `tones` and `states`: TypeScript points at each.",
      "The add and edit form asks for a name and an email. Other fields go in `customer-form.tsx`.",
      "The reminder button shows when `state` is `late` or any invoice is. If your server only accepts some of those, set the invoices of the others to `due`.",
      "Delete `use-demo-customers.ts` and `customers-page.tsx` once yours works.",
      "`money` prints US dollars until you pass your own.",
      fills, words,
    ],
  },
  {
    id: "chat-screen", name: "AI chat screen", does: "An AI chat app: past chats, a page for each, rename and delete", page: "ChatPage", demo: "useDemoChats", hook: "use-demo-chats.ts", live: "/chat",
    types: [["thread.ts", thread]], code: chatCode,
    know: [
      "The example talks to a route that streams plain text. If yours streams events or uses an SDK, only `ask` and `stream` change.",
      "The example keeps every chat under one key, so with two tabs open the last one to save wins. If that matters, save each chat under its own key or on a server.",
      "`welcome.ideas` show only while there are no chats yet. Pressing one fills the box, so people can change it before sending.",
      "Set `prompt.placeholder` to something your model is good at. The default is a sample.",
      "`onOpenChange` runs when a new chat has been sent, with its id. Sending again in an open chat does not run it.",
      "Opening the page on a chat does not move the focus. If `openId` is `null` at first and set a moment later, that counts as someone opening it. In Next.js read it with `useSearchParams`, or render the screen only in the browser as the example does.",
      "Delete `demo-chats.tsx`, `use-demo-chats.ts` and `chat-page.tsx` once yours works.",
      fills, words,
    ],
  },
  {
    id: "image-screen", name: "Image maker screen", does: "An AI image maker: settings and prompt on the left, a wall of results", page: "ImagePage", demo: "useDemoImages", hook: "use-demo-images.ts", live: "/images",
    types: [["image.ts", image]],
    know: ["`onCreate` resolves once the run is accepted. Then update its `pictures` as each one is done.", "Delete `demo-images.ts`, `use-demo-images.ts` and `image-page.tsx` once yours works.", fills],
  },
  {
    id: "settings-screen", name: "Settings screen", does: "Settings and billing: plan, people, profile and invoices, with the next bill beside them", page: "SettingsPage", demo: "useDemoSettings", hook: "use-demo-settings.ts", live: "/settings",
    types: [["settings.ts", settings], ["use-settings.ts", settingsProps]], code: settingsCode,
    know: [
      "Leave out a function and what it does is not offered. For people who may only look, leave out `onPlan`, `onInvite`, `onRole`, `onRemove`, `onCancel`, `onResume`, `onPay`, `onCard` and `onDelete`. Your server still has to check.",
      "The screen never asks for a card number. `onCard` sends people to your payment provider's page.",
      "The bill is worked out from the plan's price, the number of members and `extras`. Tax and credit are not in it, so add them to `extras` if you know them. If your prices work in another way, change `planCost` in `settings.ts`.",
      "The words say a new plan costs money from the day of the next payment. If you charge right away, change `from` in `text`.",
      "A plan holds everyone in `members`, invited people too. If invited people are free with you, leave them out of the count in `use-settings.ts`, at `seats`.",
      "`price.year` is what one month comes to when a year is paid at once. Leave it out on every plan and the yearly switch is gone.",
      "`onCancel` stops the plan on the day in `next`. Set `ending` once your server says so, and the screen offers to keep the plan.",
      "An unpaid invoice has the state `failed`. Leave out invoices that are only waiting.",
      "Delete `use-demo-settings.ts` and `settings-page.tsx` once yours works.",
      "`money` prints US dollars until you pass your own.",
      fills, words,
    ],
  },
  {
    id: "dashboard-screen", name: "Dashboard screen", does: "An overview: numbers, a chart by day, a split and a list of who comes first, for a period people pick", page: "DashboardPage", demo: "useDemoDashboard", hook: "use-demo-dashboard.ts", live: "/dashboard",
    types: [["dashboard.ts", dashboard], ["dashboard-screen.tsx", dashboardProps]], code: dashboardCode,
    know: [
      "Leave out `metrics`, `trend`, `split` or `top` and that block is not on the page. Pass it without its `values`, `series`, `parts` or `rows` while it loads.",
      "The percentages are worked out from `before`. Leave it out when there is nothing fair to compare with, such as for an account younger than two periods.",
      "Set `running` when the last point is today. The day is then left out of the comparison on both sides.",
      "Say `more: \"bad\"` for costs, errors and people who leave. Then a rise is red. Leave it out when more is neither good nor bad.",
      "Use null for a day without a measurement and 0 for a day when nothing happened.",
      "Use `whole: \"average\"` for rates, speed and people per day. Adding those up gives a number that means nothing.",
      "Pass `empty` for a new account and say what to do first, in place of a page of zeros.",
      "Use `kind: \"bar\"` for up to about 14 points. Past that bars get as thin as hairs, and a line reads better.",
      "If `trend` shows the same single number as the first metric, that number is on the page twice. Split it by something, such as product or source.",
      "Delete `use-demo-dashboard.ts` and `dashboard-page.tsx` once yours works.",
      fills, words,
    ],
  },
  {
    id: "sign-in-screen", name: "Sign-in screen", does: "Sign in, new accounts, email codes and forgotten passwords, beside a picture of your own", page: "SignInPage", demo: "useDemoSignIn", hook: "use-demo-sign-in.ts", live: "/sign-in",
    types: [["sign-in.ts", signIn], ["sign-in-screen.tsx", signInProps]], code: signInCode,
    know: [
      "It is only the page. Accounts, passwords, codes and emails are the job of your own service, such as Auth.js, Better Auth, Clerk or Supabase.",
      "Every action answers with nothing when it worked, or with what went wrong. Reject only when the service could not be reached.",
      "When people are in, go to your app inside the action. The button keeps waiting until this page is gone.",
      "The emailed link opens a page of yours. Render the screen there with `start=\"reset\"`, or `start=\"expired\"` when the link was used or is too old.",
      "Never tell a visitor which emails have an account. Send the same answer for an unknown email in `onSendLink`, and answer `{ next: \"code\" }` for a known one in `onSignUp`.",
      "The words and the boxes are for a code of 6 digits. For another length change `length`, `text.code` and the check in `use-sign-in.ts`.",
      "Leave out `onSignUp`, `onSendLink`, `onProvider` or `picture` and that part is not on the page.",
      "`text` replaces `titles` and `buttons` as a whole: pass `{ ...en.titles, signIn: \"…\" }`.",
      "Delete `use-demo-sign-in.ts` and `sign-in-page.tsx` once yours works.",
      fills, words,
    ],
  },
]

/** Only the exported types and the lines around them. The code below them is for the installed file. */
function contract(source: string) {
  const blocks = source.match(/^(?:\/\*\*(?:(?!\*\/)[\s\S])*\*\/\n)?(?:export )?type [\s\S]*?(?=\n(?:\/\*\*|export|type|const|function|import|\n)|$(?![\s\S]))/gm) ?? []
  return blocks.filter((b) => !b.includes("ReturnType<")).map((b) => b.trim()).join("\n\n")
}

/** One guide per screen, for coding tools. The types come from the source, so they cannot fall behind. */
export const screenGuides = (): Record<string, string> => Object.fromEntries(screens.map((s) => [s.id, `# ${s.name}, ${brand}

${s.does}. Live: ${origin}${s.live}

## Install

\`\`\`bash
${register}
npx shadcn@latest add @saucer/${s.id}
\`\`\`

The files land in \`components/${s.id}/\`. Render \`<${s.page} />\` first to see it run on sample data.${["dashboard-screen", "sign-in-screen"].includes(s.id) ? "" : " It brings its own \`Toaster\`: if the app already has one, use the inner screen on its own."}

## Connect your data

\`${s.demo}\` in \`${s.hook}\` is the only part that is made up. Replace it with your own state and requests, and hand the screen these props. If a function returns a Promise the screen waits for it, and if it rejects the screen says so and offers to try again.

${s.types.map(([file, source]) => `\`${file}\`\n\n\`\`\`ts\n${contract(source)}\n\`\`\``).join("\n\n")}

${s.code ? `## A working example\n\nA whole page on a real server. Change the requests to match yours.\n\n\`\`\`tsx\n${s.code.replaceAll("@/blocks/", "@/components/").trim()}\n\`\`\`\n\n` : ""}## Worth knowing

${s.know.map((k) => `- ${k}`).join("\n")}
`]))
