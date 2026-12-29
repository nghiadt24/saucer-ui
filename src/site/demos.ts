/** The finished screens that run live on the site. `file` is the HTML shell, `short` is the name in the bar above them. */
export const demos = [
  { path: "/projects", file: "projects", block: "projects-screen", name: "Projects screen", short: "Projects", about: "A working projects page built from Saucer UI components. Try search, trash and undo on sample data, plus the loading and error states." },
  { path: "/customers", file: "customers", block: "customers-screen", name: "Customers screen", short: "Customers", about: "A working customers page built from Saucer UI components. Sort and filter the table, open a customer beside it and send a reminder." },
  { path: "/chat", file: "chat", block: "chat-screen", name: "AI chat screen", short: "Chat", about: "A working AI chat app built from Saucer UI components. Ask for something, open past chats, rename them and search, all on sample answers." },
  { path: "/images", file: "images", block: "image-screen", name: "Image maker screen", short: "Images", about: "A working AI image maker built from Saucer UI components. Pick a shape and a count, describe an image and watch the wall fill with samples." },
  { path: "/settings", file: "settings", block: "settings-screen", name: "Settings screen", short: "Settings", about: "A working settings and billing page built from Saucer UI components. Change the plan, invite someone and watch the next bill add up before you confirm." },
  { path: "/dashboard", file: "dashboard", block: "dashboard-screen", name: "Dashboard screen", short: "Dashboard", about: "A working dashboard built from Saucer UI components. Pick another period, point at the charts and switch between the numbers of an AI app and a SaaS." },
  { path: "/sign-in", file: "sign-in", block: "sign-in-screen", name: "Sign-in screen", short: "Sign in", about: "A working sign-in page built from Saucer UI components. Make an account, enter a code or set a new password. Nothing you type is sent." },
] as const
