/** 法規內文節點：章節標題（heading）或條文（article） */
export interface LawNode {
  type: 'heading' | 'article'
  name?: string
  level?: number
  no?: string
  content?: string
  children: LawNode[]
}

/** 單一法規的完整資料，對應 content/laws/*.json */
export interface LawContent {
  pcode: string
  name: string
  customCategory: string
  lawLevel: string
  isAbolished: boolean
  lastSynced: string
  lastAmended: string
  effectiveNote?: string
  lawUrl?: string
  body: LawNode[]
}

/** 法規清單（首頁、左欄）所需的欄位，不含條文 */
export type LawListItem = Pick<LawContent, 'pcode' | 'name' | 'customCategory' | 'isAbolished'>
