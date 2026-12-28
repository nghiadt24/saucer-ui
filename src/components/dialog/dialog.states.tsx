import { Button } from "@/components/button/button"
import { TextField } from "@/components/text-field/text-field"
import type { DialogProps } from "./dialog"

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))
const terms = [
  ["Your files", "The files you upload belong to you. We only use them to answer your requests, never to train a model."],
  ["How long we keep them", "A file is kept for 30 days after you last open it, then removed from our servers. You can delete it sooner."],
  ["People on your team", "Members of a project can open every file in that project. Admins can see the list of files, but not what is inside."],
  ["Quota", "Your team shares one quota each month. When it runs out, new requests stop, and your existing data still opens as usual."],
  ["When things change", "If the terms change, you get an email at least 14 days ahead. If you disagree, export your data and close your account."],
]

export const states: { name: string; props: DialogProps }[] = [
  {
    name: "Confirm delete",
    props: {
      trigger: <Button>Delete project</Button>,
      tone: "danger",
      title: "Delete the Spring launch project?",
      description: "Its 12 files will be deleted and the 4 people working on it will lose access.",
      note: "Can be restored for 30 days",
      confirmLabel: "Delete project",
      cancelLabel: "Keep it",
      onConfirm: () => wait(900),
    },
  },
  {
    name: "With an input",
    props: {
      trigger: <Button>Rename project</Button>,
      title: "Rename project",
      children: <TextField label="New name" defaultValue="Spring launch" hint="Old links still work." />,
      confirmLabel: "Save name",
    },
  },
  {
    name: "Long content",
    props: {
      trigger: <Button>Read the terms</Button>,
      title: "Terms for your files",
      note: "Updated 20 December 2026",
      children: (
        <div className="flex flex-col gap-4">
          {[...terms, ...terms].map(([name, text], i) => (
            <section key={i}>
              <h3 className="font-medium">{name}</h3>
              <p className="text-muted-foreground">{text}</p>
            </section>
          ))}
        </div>
      ),
      confirmLabel: "Agree",
      cancelLabel: "Later",
    },
  },
  {
    name: "Action fails",
    props: {
      trigger: <Button>Invite to team</Button>,
      title: "Invite Ana to the Design team?",
      description: "Ana will see every project on the team.",
      confirmLabel: "Send invite",
      errorMessage: "The invite was not sent. Check your connection and try again.",
      onConfirm: async () => {
        await wait(900)
        throw new Error("network")
      },
    },
  },
]
