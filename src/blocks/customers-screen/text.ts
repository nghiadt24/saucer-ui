import type { CustomerState, InvoiceState } from "./customer"

export type CustomersText = typeof en

export const en = {
  title: "Customers", search: "Search customers", create: "Add customer",
  name: "Name", email: "Email", phone: "Phone", plan: "Plan", state: "Status", paid: "Paid", owed: "Owed", since: "Joined",
  states: { trial: "Trial", active: "Active", late: "Overdue", ended: "Ended" } as Record<CustomerState, string>,
  invoiceStates: { paid: "Paid", due: "Due", late: "Overdue" } as Record<InvoiceState, string>,
  invoice: "Invoice", invoices: "Invoices", date: "Date", amount: "Amount", noInvoices: "No invoices yet.", activity: "Activity", contact: "Contact",
  open: "Open", edit: "Edit", remove: "Delete", removeWarning: "Their invoices go too.", exportFile: "Export", remind: "Send a reminder",
  createConfirm: "Add", editTitle: "Edit customer", save: "Save", badEmail: "That email doesn't look right.", takenEmail: (name: string) => `${name} already uses this email.`,
  created: (name: string) => `${name} added`, saved: "Changes saved", removed: (count: number) => `${count} deleted`, exported: (count: number) => `${count} exported`, reminded: (name: string) => `Reminder sent to ${name}`,
  remindFailed: "The reminder wasn't sent", removeFailed: "Nothing was deleted", checkConnection: "Check your connection and try again.",
  empty: "No customers yet", emptyNote: "People who sign up will show here.", loadFailed: "Customers didn't load", invoicesFailed: "Invoices didn't load", loadingInvoices: "Loading invoices", loadFailedNote: "Check your connection and try again.",
  back: "Customers", nothing: "None",
  /** Cents only show when there are some. Put your own currency here. */
  money: (amount: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: amount % 1 ? 2 : 0 }).format(amount),
  day: (date: Date) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(date),
  month: (date: Date) => new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric" }).format(date),
}

/** The words that change when removed customers are kept. */
export const archiving: Partial<CustomersText> = { remove: "Archive", removeWarning: "They leave this list.", removed: (count) => `${count} archived`, removeFailed: "Nothing was archived" }

export const vi: CustomersText = {
  title: "Khách hàng", search: "Tìm khách hàng", create: "Thêm khách",
  name: "Tên", email: "Email", phone: "Điện thoại", plan: "Gói", state: "Trạng thái", paid: "Đã trả", owed: "Còn nợ", since: "Khách từ",
  states: { trial: "Dùng thử", active: "Đang dùng", late: "Trễ hạn", ended: "Đã dừng" },
  invoiceStates: { paid: "Đã trả", due: "Chờ trả", late: "Quá hạn" },
  invoice: "Hoá đơn", invoices: "Hoá đơn", date: "Ngày", amount: "Số tiền", noInvoices: "Chưa có hoá đơn nào.", activity: "Hoạt động", contact: "Liên hệ",
  open: "Mở", edit: "Sửa thông tin", remove: "Xoá", removeWarning: "Hoá đơn của họ cũng mất.", exportFile: "Xuất tệp", remind: "Nhắc trả tiền",
  createConfirm: "Thêm", editTitle: "Sửa khách hàng", save: "Lưu", badEmail: "Email chưa đúng, ví dụ an@example.com.", takenEmail: (name) => `${name} đang dùng email này.`,
  created: (name) => `Đã thêm ${name}`, saved: "Đã lưu thay đổi", removed: (count) => `Đã xoá ${count} khách`, exported: (count) => `Đã xuất ${count} khách`, reminded: (name) => `Đã nhắc ${name}`,
  remindFailed: "Chưa gửi được lời nhắc", removeFailed: "Chưa xoá được", checkConnection: "Kiểm tra mạng rồi thử lại.",
  empty: "Chưa có khách hàng", emptyNote: "Khách đăng ký xong sẽ hiện ở đây.", loadFailed: "Chưa tải được khách hàng", invoicesFailed: "Chưa tải được hoá đơn", loadingInvoices: "Đang tải hoá đơn", loadFailedNote: "Kiểm tra mạng rồi thử lại.",
  back: "Khách hàng", nothing: "Không",
  money: (amount) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "USD", minimumFractionDigits: amount % 1 ? 2 : 0 }).format(amount),
  day: (date) => new Intl.DateTimeFormat("vi-VN", { day: "numeric", month: "numeric", year: "numeric" }).format(date),
  month: (date) => new Intl.DateTimeFormat("vi-VN", { month: "numeric", year: "numeric" }).format(date),
}
