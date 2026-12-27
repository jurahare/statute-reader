import type { LawListItem } from '~/types/law'
import { groupLaws } from '~/utils/lawGroups'

/** 法規清單；首頁與左欄共用同一個 key，資料只取一次、payload 也只存一份 */
export async function useLawList() {
  const { data } = await useAsyncData('law-list', () => queryCollection('laws').all())

  const laws = computed(() => (data.value ?? []) as unknown as LawListItem[])
  const grouped = computed(() => groupLaws(laws.value))

  return { laws, grouped }
}
