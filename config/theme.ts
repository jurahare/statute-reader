/** 使用者所選主題在 localStorage 的鍵名 */
export const THEME_STORAGE_KEY = 'tlv-theme'

/**
 * 於首次繪製前套用主題的行內腳本，避免深色模式使用者先看到亮色畫面。
 * 須同步執行，故不能等 Vue 載入後才處理。
 */
export const themeInitScript = `(function () {
  var t
  try { t = localStorage.getItem('${THEME_STORAGE_KEY}') } catch (e) {}
  if (t !== 'light' && t !== 'dark') t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  document.documentElement.setAttribute('data-theme', t)
})()`
