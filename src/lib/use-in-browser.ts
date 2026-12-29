import { useSyncExternalStore } from "react"

const never = () => () => {}

/** False in the HTML made on a server or at build time, true once the browser has the page. Use it for what must not be decided early, such as today's date or a random id. */
export const useInBrowser = () => useSyncExternalStore(never, () => true, () => false)
