import { createContext, use, type ReactNode } from "react"

/** Text built into the components. English by default. Change the whole set with one `WordsProvider`. */
export const en = {
  cancel: "Cancel",
  failed: "That didn't work. Check your connection and try again.",
  sendFailed: "Not sent. Check your connection and try again.",
  retry: "Try again",
  send: "Send",
  stop: "Stop",
  attach: "Attach files",
  dropHere: "Drop files here",
  promptLabel: "Prompt",
  promptPlaceholder: "Make this email shorter",
  quotaLeft: (percent: number) => `${percent}% left`,
  removeFile: (name: string) => `Remove ${name}`,
  optional: "Optional",
  choose: "Choose",
  notifications: "Notifications",
  filter: "Filter",
  filtersOn: (count: number) => `${count} on`,
  clearFilters: "Clear filters",
  removeFilter: (name: string) => `Remove filter ${name}`,
  results: (count: number) => `${count} ${count === 1 ? "result" : "results"}`,
  clearSearch: "Clear search",
  filterLabel: (count: number) => (count ? `Filter, ${count} on` : "Filter"),
  filtersOff: "No filters on",
  close: "Close",
  secondsLeft: (seconds: number) => `${seconds}s left`,
  actionsFor: (name: string) => `Actions for ${name}`,
}

export type Words = typeof en

export const vi: Words = {
  cancel: "Huỷ",
  failed: "Chưa xong. Kiểm tra mạng rồi thử lại.",
  sendFailed: "Chưa gửi được. Kiểm tra mạng rồi thử lại.",
  retry: "Thử lại",
  send: "Gửi",
  stop: "Dừng",
  attach: "Đính kèm tệp",
  dropHere: "Thả tệp vào đây",
  promptLabel: "Nội dung prompt",
  promptPlaceholder: "Viết lại email này gọn hơn",
  quotaLeft: (percent) => `Còn ${percent}%`,
  removeFile: (name) => `Bỏ tệp ${name}`,
  optional: "Không bắt buộc",
  choose: "Chọn",
  notifications: "Thông báo",
  filter: "Lọc",
  filtersOn: (count) => `Đang bật ${count}`,
  clearFilters: "Bỏ lọc",
  removeFilter: (name) => `Bỏ lọc ${name}`,
  results: (count) => `${count} kết quả`,
  clearSearch: "Xoá chữ đang tìm",
  filterLabel: (count) => (count ? `Lọc, đang bật ${count}` : "Lọc"),
  filtersOff: "Chưa lọc gì",
  close: "Đóng",
  secondsLeft: (seconds) => `Còn ${seconds} giây`,
  actionsFor: (name) => `Thao tác với ${name}`,
}

const Context = createContext(en)

export function WordsProvider({ words, children }: { words: Words; children: ReactNode }) {
  return <Context value={words}>{children}</Context>
}

export const useWords = () => use(Context)
