/** Drops accents and case, so typing "creme" also finds "Crème". */
export const fold = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/đ/gi, "d").toLowerCase().trim()
