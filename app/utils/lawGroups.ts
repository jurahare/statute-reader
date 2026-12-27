import { categoryOrder, laws as lawConfig } from '../../config/laws.config'
import type { LawListItem } from '../types/law'

export interface LawGroup {
  category: string
  laws: LawListItem[]
}

/**
 * 將法規依分類分組。
 * 分類依 categoryOrder 排列，未列入者附加在最後；分類內依 laws.config.ts 的順序排列。
 */
export function groupLaws(items: LawListItem[]): LawGroup[] {
  const rank = new Map(lawConfig.map((l, i) => [l.pcode, i]))
  const sorted = [...items].sort(
    (a, b) => (rank.get(a.pcode) ?? Infinity) - (rank.get(b.pcode) ?? Infinity) || 0,
  )

  const map = new Map<string, LawListItem[]>()
  for (const law of sorted) {
    const group = map.get(law.customCategory)
    if (group) group.push(law)
    else map.set(law.customCategory, [law])
  }

  const known = categoryOrder.filter((cat) => map.has(cat))
  const extra = [...map.keys()].filter((cat) => !categoryOrder.includes(cat))
  return [...known, ...extra].map((category) => ({ category, laws: map.get(category)! }))
}
