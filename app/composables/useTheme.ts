import { THEME_STORAGE_KEY } from '~~/config/theme'

type ThemeMode = 'light' | 'dark'

export function useTheme() {
  const mode = useState<ThemeMode>('theme', () => 'light')

  // 主題已由 <head> 內的 themeInitScript 套用；掛載後才讀回，使首次渲染與預渲染的 HTML 一致
  onMounted(() => {
    mode.value = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'
  })

  // 按鈕顯示的是「切換後」的目標模式
  const targetMode = computed<ThemeMode>(() => (mode.value === 'dark' ? 'light' : 'dark'))
  const icon = computed(() => (targetMode.value === 'dark' ? '🌙' : '☀️'))
  const label = computed(() => (targetMode.value === 'dark' ? '暗' : '亮'))

  function toggle() {
    mode.value = targetMode.value
    document.documentElement.setAttribute('data-theme', mode.value)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, mode.value)
    } catch {
      // 瀏覽器停用儲存空間時，僅本次瀏覽有效
    }
  }

  return { mode, targetMode, icon, label, toggle }
}
