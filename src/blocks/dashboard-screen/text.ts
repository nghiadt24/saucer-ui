import type { Block } from "./dashboard"

export type DashboardText = typeof en

export const en = {
  title: "Overview",
  period: "Period",
  running: "Today is not over yet",
  more: (share: string) => `${share} more`,
  less: (share: string) => `${share} less`,
  share: "Share",
  numbers: "Numbers",
  noRows: "Nothing in this period",
  failed: { metrics: "The numbers didn't load", trend: "This chart didn't load", split: "This chart didn't load", top: "This list didn't load" } as Record<Block, string>,
  allFailed: "The overview didn't load",
  checkConnection: "Check your connection and try again.",
}

export const vi: DashboardText = {
  title: "Tổng quan",
  period: "Khoảng ngày",
  running: "Hôm nay chưa hết ngày",
  more: (share) => `Tăng ${share}`,
  less: (share) => `Giảm ${share}`,
  share: "Tỉ lệ",
  numbers: "Các con số",
  noRows: "Không có gì trong khoảng này",
  failed: { metrics: "Chưa tải được các con số", trend: "Chưa tải được biểu đồ", split: "Chưa tải được biểu đồ", top: "Chưa tải được danh sách" },
  allFailed: "Chưa tải được trang tổng quan",
  checkConnection: "Kiểm tra mạng rồi thử lại.",
}
