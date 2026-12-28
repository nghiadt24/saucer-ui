export type Place = "mine" | "shared" | "trash"
export type Kind = "image" | "video" | "page"

export type Project = {
  id: string
  name: string
  /** Anything `new Date()` can read, such as an ISO string from an API. */
  editedAt: string | number | Date
  place: Place
  /** Used by the Type filter. */
  kind?: Kind
  /** Cover images, most important first. With none, the card shows a drawing. */
  covers?: string[]
  /** Name of the person who shared it. Replaces the last edit in the Shared tab. */
  sharedBy?: string
  /** When set, the card is a real link that can open in a new tab. */
  href?: string
}
