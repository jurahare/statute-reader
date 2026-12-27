import type { LawListItem } from '~/types/law'
import { groupLaws } from '~/utils/lawGroups'
import { staticCache } from '~/utils/staticCache'

/** 法規清單；首頁與左欄共用同一個 key，資料只取一次、payload 也只存一份 */
export async function useLawList() {
  const { data } = await useAsyncData(
    'law-list',
    () =>
      // 只取清單欄位：若連同 body 查詢，全部法規的條文都會寫進每一頁的 payload
      queryCollection('laws').select('pcode', 'name', 'customCategory', 'isAbolished').all(),
    { getCachedData: staticCache },
  )

  const laws = computed(() => (data.value ?? []) as unknown as LawListItem[])
  const grouped = computed(() => groupLaws(laws.value))

  return { laws, grouped }
}
