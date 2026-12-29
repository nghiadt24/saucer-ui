import type { Cycle, Role } from "./settings"

export type SettingsText = typeof en

const s = (n: number) => (n === 1 ? "" : "s")

export const en = {
  title: "Settings", loading: "Loading settings", loadFailed: "Settings didn't load", checkConnection: "Check your connection and try again.",
  plan: "Plan", yearly: "Pay yearly", saves: (percent: number) => `Save ${percent}%`, perSeat: "a seat", perPlan: "a month", seats: "Seats",
  tooSmall: (holds: number, have: number) => `Holds ${holds} seat${s(holds)}, you have ${have}`,
  left: (amount: string) => `${amount} left`, of: (used: string, limit: string) => `${used} of ${limit}`,
  bill: "Next bill", total: "Total", undo: "Undo", confirm: "Confirm change", review: "Review", seeBill: "See bill", unconfirmed: "Not confirmed yet",
  planSeats: (plan: string, n: number) => `${n} ${plan} seat${s(n)}`, planWhole: (plan: string) => `${plan} plan`,
  each: (price: string, cycle: Cycle) => `${price} each ${cycle}`, inviting: "The person you are inviting", noCost: "No extra cost",
  /** When a change starts to cost money. If you charge right away, say so here. */
  from: (cycle: Cycle, date: string) => `${cycle === "year" ? "A year" : "A month"}, from ${date}`, freeFrom: (date: string) => `Free from ${date}`,
  nextPayment: (date: string) => `Next payment on ${date}`, nothingDue: "Nothing is charged", ends: (plan: string, date: string) => `${plan} ends on ${date}`,
  changed: (plan: string) => `You are now on ${plan}`, changeFailed: "Not changed. Nothing was charged.",
  cardEnding: (brand: string, last4: string) => `${brand} ending in ${last4}`, expires: (date: string) => `Expires ${date}`, noCard: "No card yet", noCardNote: "Only paid plans need one", changeCard: "Change", addCard: "Add card", cardFailed: "The card page didn't open",
  unpaid: "The last payment didn't go through", unpaidNote: (date: string) => `Everyone keeps access until ${date}.`, unpaidLine: (amount: string, date: string) => `${amount} from ${date} is not paid`, pay: (amount: string) => `Pay ${amount}`, paidNow: "Paid", payFailed: "The payment didn't go through",
  endingNote: "After that the workspace moves to the free plan.", keep: (plan: string) => `Keep ${plan}`, kept: (plan: string) => `You are staying on ${plan}`, keepFailed: "The plan was not kept",
  cancelPlan: "Cancel plan", cancelNote: (date: string) => `Keeps working until ${date}`, cancelAsk: (plan: string) => `Cancel ${plan}?`, cancelWarning: (date: string) => `Everything keeps working until ${date}. Then the workspace moves to the free plan, and nothing more is charged.`,
  invoices: "Invoices", noInvoices: "Your first invoice shows up here after you pay.", notPaid: "Not paid", download: (date: string) => `Download the invoice of ${date}`, downloadFailed: "The invoice wasn't downloaded", showAll: (n: number) => `Show all ${n}`, showFewer: "Show fewer",
  members: "Members", roles: { owner: "Owner", admin: "Admin", member: "Member" } as Record<Role, string>, roleHints: { admin: "Can change people, plan and card", member: "Can use the workspace, not change it" },
  roleOf: (name: string) => `Role of ${name}`, roleFailed: (name: string) => `The role of ${name} wasn't changed`, pending: "Invited, has not joined",
  invite: "Invite", inviteLabel: "Invite by email", inviteExample: "name@example.com", invited: (email: string) => `Invite sent to ${email}`, inviteFailed: "Not sent. Check your connection.", here: (name: string) => `${name} is already here`,
  full: (plan: string, n: number) => `${plan} holds ${n} seat${s(n)}, and all are taken.`, seePlans: "See plans",
  remove: "Remove", removeWarning: (name: string) => `${name} loses access right away.`, takeBack: "Take back invite", takeBackWarning: "The link in the email stops working.", removed: (name: string) => `${name} was removed`, removeFailed: (name: string) => `${name} wasn't removed`,
  profile: "Profile", name: "Name", email: "Email", save: "Save", saved: "Profile saved", saveFailed: "Not saved. Check your connection.", noName: "Write your name", badEmail: "Write the full address, like name@example.com",
  notices: "Email me about", noticeFailed: (name: string) => `${name} wasn't changed`,
  deleteWorkspace: "Delete workspace", deleteNote: "For everyone, for good", delete: "Delete", deleteAsk: (name: string) => `Delete ${name}?`, deleteWarning: "Everything in it is deleted for everyone. This cannot be undone.", typeToConfirm: (name: string) => `Type ${name} to confirm`,
  /** Cents only show when there are some. Put your own currency here. */
  money: (amount: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: amount % 1 ? 2 : 0 }).format(amount),
  number: (n: number) => n.toLocaleString("en-US"),
  day: (date: Date) => new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(date),
  dayShort: (date: Date) => new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric" }).format(date),
}

export const vi: SettingsText = {
  title: "Cài đặt", loading: "Đang tải cài đặt", loadFailed: "Chưa tải được cài đặt", checkConnection: "Kiểm tra mạng rồi thử lại.",
  plan: "Gói", yearly: "Trả theo năm", saves: (percent) => `Rẻ hơn ${percent}%`, perSeat: "một người", perPlan: "một tháng", seats: "Chỗ ngồi",
  tooSmall: (holds, have) => `Chứa ${holds} người, bạn đang có ${have}`,
  left: (amount) => `Còn ${amount}`, of: (used, limit) => `${used} trên ${limit}`,
  bill: "Hoá đơn tới", total: "Tổng", undo: "Hoàn tác", confirm: "Xác nhận đổi", review: "Xem lại", seeBill: "Xem hoá đơn", unconfirmed: "Chưa xác nhận",
  planSeats: (plan, n) => `${n} người, gói ${plan}`, planWhole: (plan) => `Gói ${plan}`,
  each: (price, cycle) => `${price} mỗi ${cycle === "year" ? "năm" : "tháng"}`, inviting: "Người bạn đang mời", noCost: "Không thêm tiền",
  from: (cycle, date) => `Mỗi ${cycle === "year" ? "năm" : "tháng"}, từ ${date}`, freeFrom: (date) => `Miễn phí từ ${date}`,
  nextPayment: (date) => `Trả tiền lần tới ngày ${date}`, nothingDue: "Không phải trả gì", ends: (plan, date) => `Gói ${plan} dừng ngày ${date}`,
  changed: (plan) => `Đã chuyển sang gói ${plan}`, changeFailed: "Chưa đổi được. Chưa trừ tiền.",
  cardEnding: (brand, last4) => `${brand} đuôi ${last4}`, expires: (date) => `Hết hạn ${date}`, noCard: "Chưa có thẻ", noCardNote: "Gói trả tiền mới cần thẻ", changeCard: "Đổi thẻ", addCard: "Thêm thẻ", cardFailed: "Chưa mở được trang thẻ",
  unpaid: "Lần trả tiền vừa rồi bị lỗi", unpaidNote: (date) => `Mọi người vẫn dùng được tới ${date}.`, unpaidLine: (amount, date) => `Còn ${amount} từ ${date} chưa trả`, pay: (amount) => `Trả ${amount}`, paidNow: "Đã trả", payFailed: "Chưa trả được",
  endingNote: "Sau đó không gian chuyển về gói miễn phí.", keep: (plan) => `Giữ gói ${plan}`, kept: (plan) => `Vẫn giữ gói ${plan}`, keepFailed: "Chưa giữ lại được gói",
  cancelPlan: "Huỷ gói", cancelNote: (date) => `Vẫn dùng được tới ${date}`, cancelAsk: (plan) => `Huỷ gói ${plan}?`, cancelWarning: (date) => `Mọi thứ vẫn chạy tới ${date}. Sau đó không gian chuyển về gói miễn phí và không trừ tiền nữa.`,
  invoices: "Hoá đơn", noInvoices: "Hoá đơn đầu tiên sẽ hiện ở đây sau khi bạn trả tiền.", notPaid: "Chưa trả", download: (date) => `Tải hoá đơn ngày ${date}`, downloadFailed: "Chưa tải được hoá đơn", showAll: (n) => `Xem cả ${n}`, showFewer: "Thu gọn",
  members: "Thành viên", roles: { owner: "Chủ", admin: "Quản trị", member: "Thành viên" }, roleHints: { admin: "Đổi được người, gói và thẻ", member: "Chỉ dùng, không đổi cài đặt" },
  roleOf: (name) => `Vai trò của ${name}`, roleFailed: (name) => `Chưa đổi được vai trò của ${name}`, pending: "Đã mời, chưa vào",
  invite: "Mời", inviteLabel: "Mời qua email", inviteExample: "ten@example.com", invited: (email) => `Đã mời ${email}`, inviteFailed: "Chưa gửi được. Kiểm tra mạng.", here: (name) => `${name} đã ở đây rồi`,
  full: (plan, n) => `Gói ${plan} chứa ${n} người và đã đủ.`, seePlans: "Xem các gói",
  remove: "Xoá", removeWarning: (name) => `${name} mất quyền vào ngay.`, takeBack: "Rút lời mời", takeBackWarning: "Đường dẫn trong thư sẽ hết dùng được.", removed: (name) => `Đã xoá ${name}`, removeFailed: (name) => `Chưa xoá được ${name}`,
  profile: "Hồ sơ", name: "Tên", email: "Email", save: "Lưu", saved: "Đã lưu hồ sơ", saveFailed: "Chưa lưu được. Kiểm tra mạng.", noName: "Nhập tên của bạn", badEmail: "Nhập đủ địa chỉ, ví dụ ten@example.com",
  notices: "Gửi email cho tôi khi có", noticeFailed: (name) => `Chưa đổi được ${name}`,
  deleteWorkspace: "Xoá không gian", deleteNote: "Mất với mọi người, không lấy lại được", delete: "Xoá", deleteAsk: (name) => `Xoá ${name}?`, deleteWarning: "Mọi thứ bên trong mất với tất cả mọi người, không lấy lại được.", typeToConfirm: (name) => `Gõ ${name} để xác nhận`,
  money: (amount) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "USD", minimumFractionDigits: amount % 1 ? 2 : 0 }).format(amount),
  number: (n) => n.toLocaleString("vi-VN"),
  day: (date) => new Intl.DateTimeFormat("vi-VN", { day: "numeric", month: "numeric", year: "numeric" }).format(date),
  dayShort: (date) => new Intl.DateTimeFormat("vi-VN", { day: "numeric", month: "numeric" }).format(date),
}
