export type ChatScreenText = typeof en

export const en = {
  recent: "Recent", create: "New chat", find: "Find a chat", more: "Show more", made: "Made here",
  rename: "Rename", renameTitle: "Rename chat", name: "Name", save: "Save", remove: "Delete", removeWarning: "Its messages and results go too.",
  removed: "Chat deleted", removeFailed: "The chat wasn't deleted", checkConnection: "Check your connection and try again.",
  againFailed: "No new answer", loadFailed: "Chats didn't load", threadFailed: "This chat didn't load", missing: "This chat is gone", missingNote: "It was deleted, or the link is wrong.", loading: "Loading chat",
  open: (name: string) => `Open ${name}`, download: "Download", back: "All chats", running: "Answering", unread: "New answer",
}

export const vi: ChatScreenText = {
  recent: "Gần đây", create: "Đoạn chat mới", find: "Tìm đoạn chat", more: "Xem thêm", made: "Đã làm",
  rename: "Đổi tên", renameTitle: "Đổi tên đoạn chat", name: "Tên", save: "Lưu", remove: "Xoá", removeWarning: "Tin nhắn và kết quả cũng mất.",
  removed: "Đã xoá đoạn chat", removeFailed: "Chưa xoá được đoạn chat", checkConnection: "Kiểm tra mạng rồi thử lại.",
  againFailed: "Chưa trả lời lại được", loadFailed: "Chưa tải được lịch sử", threadFailed: "Chưa tải được đoạn chat", missing: "Đoạn chat này không còn", missingNote: "Nó đã bị xoá, hoặc đường dẫn sai.", loading: "Đang tải đoạn chat",
  open: (name) => `Mở ${name}`, download: "Tải về", back: "Mọi đoạn chat", running: "Đang trả lời", unread: "Có câu trả lời mới",
}
