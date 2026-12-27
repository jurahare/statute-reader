import type { LawContent } from '~/types/law'
import { collectHeadings, withAnchors } from '~/utils/lawTree'
import { staticCache } from '~/utils/staticCache'

/**
 * 目前路由所指的法規；不在法規頁時為 null。
 *
 * 由路由推導，不放在模組層級的 ref：預渲染時各頁共用同一個模組，
 * 模組狀態會讓某一頁的章節索引混入另一頁的 HTML。
 * 頁面、版面與章節索引使用同一個 key，資料只取一次。
 */
export function useLaw() {
  const route = useRoute()
  const pcode = computed(() => (route.params.pcode as string | undefined) ?? '')

  const request = useAsyncData(
    () => `law-${pcode.value || 'none'}`,
    async () => {
      if (!pcode.value) return null
      return await queryCollection('laws').where('pcode', '=', pcode.value).first()
    },
    { getCachedData: staticCache },
  )

  const law = computed(() => (request.data.value ?? null) as unknown as LawContent | null)
  const body = computed(() => withAnchors(law.value?.body ?? []))
  const headings = computed(() => collectHeadings(body.value))

  return { pcode, law, body, headings, ready: request }
}
