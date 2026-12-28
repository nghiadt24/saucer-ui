export type Piece = { id: string; name: string; kind: "action" | "form" | "message" | "content" }

/** Every component in the kit. The docs, the registry and the AI guide all read from here, so they never drift apart. */
export const catalog: Piece[] = [
  { id: "action-menu", name: "Action menu", kind: "action" },
  { id: "button", name: "Button", kind: "action" },
  { id: "icon-button", name: "Icon button", kind: "action" },
  { id: "checkbox", name: "Checkbox", kind: "form" },
  { id: "choice-group", name: "Choice group", kind: "form" },
  { id: "prompt-input", name: "Prompt input", kind: "form" },
  { id: "radio-group", name: "Radio group", kind: "form" },
  { id: "search-filter", name: "Search and filter", kind: "form" },
  { id: "select", name: "Select", kind: "form" },
  { id: "switch", name: "Switch", kind: "form" },
  { id: "text-field", name: "Text field", kind: "form" },
  { id: "card-grid", name: "Card grid", kind: "content" },
  { id: "file-chip", name: "File chip", kind: "content" },
  { id: "project-card", name: "Project card", kind: "content" },
  { id: "tabs", name: "Tabs", kind: "content" },
  { id: "dialog", name: "Dialog", kind: "message" },
  { id: "empty-state", name: "Empty state", kind: "message" },
  { id: "loading", name: "Loading", kind: "message" },
  { id: "toast", name: "Toast", kind: "message" },
  { id: "tooltip", name: "Tooltip", kind: "message" },
]
