const day = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()

/** "today", "3 days ago", "last week", in the language passed in. */
function relative(locale: string) {
  const format = new Intl.RelativeTimeFormat(locale, { numeric: "auto" })
  return (date: Date) => {
    const days = Math.max(0, Math.round((day(new Date()) - day(date)) / 864e5))
    if (days < 7) return format.format(-days, "day")
    if (days < 30) return format.format(-Math.floor(days / 7), "week")
    if (days < 365) return format.format(-Math.floor(days / 30), "month")
    return format.format(-Math.floor(days / 365), "year")
  }
}
const isFresh = (date: Date) => Date.now() - date.getTime() < 60_000
const ago = { en: relative("en"), vi: relative("vi") }

/** Every word on the screen. Change them here, or pass another set through the `text` prop. */
export const en = {
  title: "Projects",
  groups: "Project groups",
  sort: "Sort by",
  byEdited: "Last edited",
  byName: "Name",
  search: "Search projects",
  kind: "Type",
  image: "Images",
  video: "Videos",
  page: "Pages",
  edited: "Edited",
  week: "Last 7 days",
  month: "Last 30 days",
  loading: "Loading projects",
  editedAt: (date: Date) => (isFresh(date) ? "Edited just now" : `Edited ${ago.en(date)}`),
  sharedBy: (name: string) => `Shared by ${name}`,

  mine: "Mine",
  mineList: "My projects",
  shared: "Shared with me",
  sharedList: "Projects shared with me",
  trash: "Trash",
  trashList: "Projects in the trash",

  mineEmpty: "No projects yet",
  mineEmptyNote: "Start one, or bring in photos you already have.",
  sharedEmpty: "Nothing shared with you yet",
  sharedEmptyNote: "Projects people share with you show up here.",
  trashEmpty: "The trash is empty",
  trashEmptyNote: "Projects you move here can be restored.",
  noMatch: "No projects match",
  noMatchNote: "Try a shorter word, or clear the filters.",
  clear: "Clear everything",
  loadFailed: "Projects didn't load",
  loadFailedNote: "Check your connection and try again.",

  create: "New project",
  createConfirm: "Create project",
  createName: "Project name",
  createHint: "You can change it later.",
  created: (name: string) => `${name} created`,
  upload: "Upload photos",
  uploaded: (count: number) => (count === 1 ? "1 photo uploaded" : `${count} photos uploaded`),
  uploadFailed: "Photos weren't uploaded",

  rename: "Rename",
  renameTitle: "Rename project",
  renameName: "New name",
  renameConfirm: "Save name",
  renamed: (name: string) => `Renamed to ${name}`,
  duplicate: "Duplicate",
  copyOf: (name: string) => `${name} copy`,
  duplicated: (name: string) => `${name} duplicated`,
  moveToTrash: "Move to trash",
  movedToTrash: (name: string) => `${name} moved to trash`,
  undo: "Undo",
  restore: "Restore",
  restored: (name: string) => `${name} restored`,
  leave: "Leave project",
  leaveWarning: "To come back, the owner has to invite you again.",
  left: (name: string) => `You left ${name}`,
  remove: "Delete forever",
  removeWarning: "Every file inside goes with it. This can't be undone.",
  removed: (name: string) => `${name} deleted`,
  unchanged: (name: string) => `${name} wasn't changed`,
  checkConnection: "Check your connection and try again.",
}

export type ProjectsText = typeof en

export const vi: ProjectsText = {
  title: "Dự án",
  groups: "Nhóm dự án",
  sort: "Sắp xếp",
  byEdited: "Mới sửa",
  byName: "Theo tên",
  search: "Tìm dự án",
  kind: "Loại",
  image: "Ảnh",
  video: "Phim",
  page: "Trang",
  edited: "Sửa lần cuối",
  week: "7 ngày qua",
  month: "30 ngày qua",
  loading: "Đang tải dự án",
  editedAt: (date) => (isFresh(date) ? "Vừa sửa" : `Sửa ${ago.vi(date).toLowerCase()}`),
  sharedBy: (name) => `${name} chia sẻ`,

  mine: "Của tôi",
  mineList: "Dự án của tôi",
  shared: "Được chia sẻ",
  sharedList: "Dự án được chia sẻ",
  trash: "Thùng rác",
  trashList: "Dự án trong thùng rác",

  mineEmpty: "Chưa có dự án nào",
  mineEmptyNote: "Tạo dự án đầu tiên, hoặc đưa ảnh có sẵn vào.",
  sharedEmpty: "Chưa ai chia sẻ dự án với bạn",
  sharedEmptyNote: "Dự án được chia sẻ sẽ hiện ở đây.",
  trashEmpty: "Thùng rác đang trống",
  trashEmptyNote: "Dự án bỏ vào đây vẫn khôi phục được.",
  noMatch: "Không có dự án nào khớp",
  noMatchNote: "Thử từ khác ngắn hơn, hoặc bỏ bộ lọc.",
  clear: "Bỏ hết điều kiện",
  loadFailed: "Chưa tải được dự án",
  loadFailedNote: "Kiểm tra mạng rồi thử lại.",

  create: "Tạo dự án",
  createConfirm: "Tạo dự án",
  createName: "Tên dự án",
  createHint: "Đổi lại lúc nào cũng được.",
  created: (name) => `Đã tạo ${name}`,
  upload: "Tải ảnh lên",
  uploaded: (count) => `Đã tải ${count} ảnh lên`,
  uploadFailed: "Chưa tải được ảnh lên",

  rename: "Đổi tên",
  renameTitle: "Đổi tên dự án",
  renameName: "Tên mới",
  renameConfirm: "Lưu tên",
  renamed: (name) => `Đã đổi tên thành ${name}`,
  duplicate: "Nhân bản",
  copyOf: (name) => `${name}, bản sao`,
  duplicated: (name) => `Đã nhân bản ${name}`,
  moveToTrash: "Bỏ vào thùng rác",
  movedToTrash: (name) => `Đã bỏ ${name} vào thùng rác`,
  undo: "Hoàn tác",
  restore: "Khôi phục",
  restored: (name) => `Đã khôi phục ${name}`,
  leave: "Rời dự án",
  leaveWarning: "Muốn vào lại thì chủ dự án phải mời lần nữa.",
  left: (name) => `Đã rời ${name}`,
  remove: "Xoá hẳn",
  removeWarning: "Mọi tệp bên trong mất theo, không lấy lại được.",
  removed: (name) => `Đã xoá hẳn ${name}`,
  unchanged: (name) => `${name} chưa thay đổi`,
  checkConnection: "Kiểm tra mạng rồi thử lại.",
}
