import type { Ratio } from "./image"

export type ImageScreenText = typeof en

export const en = {
  ratio: "Shape", count: "Images", closeness: "Follow the description", loose: "Loosely", close: "Closely", options: "Options",
  ratios: { "1:1": "Square", "3:4": "Portrait", "4:3": "Landscape", "9:16": "Tall", "16:9": "Wide" } as Record<Ratio, string>,
  images: (n: number) => `${n} ${n === 1 ? "image" : "images"}`,
  making: (n: number) => `Making image ${n}`, progress: (done: number, all: number) => `${done} of ${all} ready`, stop: "Stop",
  failed: "This one didn't come out", blocked: "This description isn't allowed. Change it and try again.", broken: "This image can't be opened",
  open: (n: number, prompt: string) => `Open image ${n}, ${prompt}`, place: (n: number, all: number) => `${n} of ${all}`, previous: "Previous image", next: "Next image",
  follow: "Use as a start", sample: "Starting image", download: "Download", downloaded: "Image downloaded", downloadFailed: "The image wasn't downloaded",
  reuse: "Use this description", remove: "Delete image", removeWarning: "You can't get it back.", removed: "Image deleted", removeFailed: "The image wasn't deleted",
  removeRun: "Delete all", removeRunWarning: "Every image from this description goes too.", removedRun: "Images deleted", removeRunFailed: "The images weren't deleted",
  checkConnection: "Check your connection and try again.", loadFailed: "Your images didn't load", loading: "Loading your images", history: "Your images",
}

export const vi: ImageScreenText = {
  ratio: "Khổ ảnh", count: "Số ảnh", closeness: "Bám theo mô tả", loose: "Thoáng", close: "Sát từng chữ", options: "Tuỳ chọn",
  ratios: { "1:1": "Vuông", "3:4": "Đứng", "4:3": "Ngang", "9:16": "Cao", "16:9": "Rộng" },
  images: (n) => `${n} ảnh`,
  making: (n) => `Đang tạo ảnh ${n}`, progress: (done, all) => `Xong ${done} trên ${all}`, stop: "Dừng",
  failed: "Ảnh này bị lỗi", blocked: "Mô tả này không được phép. Đổi mô tả rồi tạo lại.", broken: "Không mở được ảnh này",
  open: (n, prompt) => `Mở ảnh ${n}, ${prompt}`, place: (n, all) => `${n} trên ${all}`, previous: "Ảnh trước", next: "Ảnh sau",
  follow: "Làm tiếp từ ảnh này", sample: "Ảnh mẫu", download: "Tải về", downloaded: "Đã tải ảnh", downloadFailed: "Chưa tải được ảnh",
  reuse: "Dùng lại mô tả", remove: "Xoá ảnh", removeWarning: "Không lấy lại được.", removed: "Đã xoá ảnh", removeFailed: "Chưa xoá được ảnh",
  removeRun: "Xoá cả lượt", removeRunWarning: "Mọi ảnh của mô tả này cũng mất.", removedRun: "Đã xoá cả lượt", removeRunFailed: "Chưa xoá được cả lượt",
  checkConnection: "Kiểm tra mạng rồi thử lại.", loadFailed: "Chưa tải được ảnh cũ", loading: "Đang tải ảnh cũ", history: "Ảnh đã tạo",
}
