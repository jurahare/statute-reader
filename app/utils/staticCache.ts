/**
 * 供 useAsyncData 的 getCachedData 使用：資料在建置時即已固定，payload 有就一律沿用，
 * 避免較晚掛載的元件（如手機抽屜）在瀏覽器端重新查詢、因而下載整個內容資料庫。
 */
export function staticCache(key: string, nuxtApp: ReturnType<typeof useNuxtApp>) {
  return nuxtApp.payload.data[key] ?? nuxtApp.static.data[key]
}
