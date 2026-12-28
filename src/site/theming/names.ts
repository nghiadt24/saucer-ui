/** What each colour name means. `pnpm check` catches names that are in tokens.css but not listed here, and the reverse. */
export const names: { title: string; list: [name: string, about: string][] }[] = [
  { title: "Surfaces", list: [
    ["background", "The page itself."],
    ["card", "The sheet you read from."],
    ["muted", "The tray under it, and the inside of a field."],
    ["accent", "A row or a quiet button under the pointer."],
    ["scrim", "The shade behind a dialog."],
  ] },
  { title: "Text", list: [
    ["foreground", "Main text."],
    ["card-foreground", "Text on a sheet."],
    ["accent-foreground", "Text on a highlighted row."],
    ["muted-foreground", "Hints, notes and quiet icons."],
  ] },
  { title: "Colour", list: [
    ["primary", "The one solid button in a block."],
    ["primary-foreground", "Its text."],
    ["primary-hover", "The same button under the pointer."],
    ["signal", "Switches and ticks that are on, progress, the drop area."],
    ["signal-foreground", "The tick inside."],
    ["signal-ink", "The same colour, dark or light enough for text."],
    ["ring", "The outline around whatever has focus."],
  ] },
  { title: "States", list: [
    ["success", "Something finished."],
    ["success-soft", "The patch behind that icon."],
    ["destructive", "Errors, and buttons that delete."],
    ["destructive-foreground", "Text on a delete button."],
    ["destructive-hover", "A delete button under the pointer."],
    ["destructive-soft", "The patch behind an error icon."],
  ] },
  { title: "Shape", list: [
    ["border", "Edges of cards, menus and plain buttons."],
    ["input", "The edge of a checkbox, and of a field under the pointer."],
    ["corner-control", "Corners of buttons, fields and selects."],
    ["corner-field", "Corners of a sheet. The tray adds 4px so both curves run together."],
    ["elevation-1", "The shadow of a sheet or a button."],
    ["elevation-2", "The shadow of anything that floats."],
  ] },
]
