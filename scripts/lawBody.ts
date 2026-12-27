import type { LawNode } from '../app/types/law'

/** 全國法規資料庫 API 的條文列 */
export interface RawArticle {
  ArticleType: 'C' | 'A' // C = 章節標題（含編/章/節/款/目）, A = 條文
  ArticleNo?: string // 條號，僅 ArticleType='A' 時有值
  ArticleContent: string // 條文內容或章節標題文字
}

/** 章節單位由大到小；索引即為層級（編=0, 章=1, 節=2, 款=3, 目=4） */
const UNITS = ['編', '章', '節', '款', '目']

/**
 * 判斷章節標題的層級。
 * 以標題字面的單位為準；API 的縮排並不可靠（民法的「款」與「節」縮排層級相同）。
 * 認不出單位時才退回以縮排估算：4 個半形空格 ≈ 一層。
 */
export function getHeadingLevel(raw: string): number {
  const unit = raw.trim().match(/^第[\s\d一二三四五六七八九十百零]+([編章節款目])/)?.[1]
  if (unit) return UNITS.indexOf(unit)
  return Math.round(raw.match(/^\s*/)![0].length / 4)
}

// ── 文字正規化 — 章節/條號格式轉換 ──

/** 中文數字 → 阿拉伯數字（支援 零～九百九十九） */
function chineseToArabic(text: string): string {
  const map: Record<string, number> = {
    零: 0,
    一: 1,
    二: 2,
    三: 3,
    四: 4,
    五: 5,
    六: 6,
    七: 7,
    八: 8,
    九: 9,
    十: 10,
    百: 100,
  }

  let result = 0
  let current = 0

  for (const char of text) {
    const val = map[char]
    if (val === undefined) return text
    if (val >= 10) {
      current = (current || 1) * val
      result += current
      current = 0
    } else {
      current = val
    }
  }
  result += current
  return String(result)
}

/**
 * 正規化章節標題。
 * "第 一 章 總則"       → "第1章　總則"
 * "第 五 章 之一 外國公司" → "第5章之1　外國公司"
 * "第 五 目之一 當事人訊問" → "第5目之1　當事人訊問"
 */
export function normalizeHeading(text: string): string {
  const m = text.match(
    /^(第\s*[一二三四五六七八九十百零]+\s*[編章節款目](?:\s*之\s*[一二三四五六七八九十百零]+)?)\s*(.*)$/,
  )
  if (!m) return text

  let id = m[1]!
  const name = m[2]!

  id = id.replace(/\s+/g, '')
  id = id.replace(/之([一二三四五六七八九十百零]+)/g, (_, n) => '之' + chineseToArabic(n))
  id = id.replace(/[一二三四五六七八九十百零]+/g, (s) => chineseToArabic(s))

  return id + '\u3000' + name
}

/**
 * 正規化條號。
 * "第 1 條"   → "第1條"
 * "第 1-1 條" → "第1條之1"
 */
export function normalizeArticleNo(no: string): string {
  let result = no.replace(/\s+/g, '')
  result = result.replace(/^第(\d+)-(\d+)條$/, '第$1條之$2')
  return result
}

// ── 樹狀結構解析 — 將 API 的 flat 條文列表轉為巢狀 body tree ──

/**
 * 根據 ArticleType 與章節層級，將 flat 列表轉為巢狀 LawNode 樹。
 * - ArticleType 'C' → heading 節點（依單位決定父子關係）
 * - ArticleType 'A' → article 節點（掛在當前 stack 頂層 heading 下）
 */
export function buildBody(rawArticles: RawArticle[]): LawNode[] {
  const root: LawNode[] = []
  const stack: LawNode[] = [] // 每層目前作用中的 heading

  for (const item of rawArticles) {
    if (item.ArticleType === 'C') {
      // ── 章節標題 ──
      const level = getHeadingLevel(item.ArticleContent)
      const node: LawNode = {
        type: 'heading',
        name: normalizeHeading(item.ArticleContent.trim()),
        level,
        children: [],
      }

      // 退棧：彈出所有層級 ≥ 當前層級的節點，找到父節點
      while (stack.length > 0) {
        const top = stack[stack.length - 1]!
        if ((top.level ?? 0) < level) break
        stack.pop()
      }

      if (stack.length === 0) {
        root.push(node) // 頂層 heading
      } else {
        stack[stack.length - 1]!.children.push(node) // 掛在父 heading 下
      }
      stack.push(node)
    } else if (item.ArticleType === 'A' && item.ArticleNo) {
      // ── 條文 ──
      const article: LawNode = {
        type: 'article',
        no: normalizeArticleNo(item.ArticleNo.trim()),
        content: item.ArticleContent.trim(),
        children: [],
      }
      if (stack.length === 0) {
        root.push(article) // 無章節的罕見情況
      } else {
        stack[stack.length - 1]!.children.push(article)
      }
    }
  }

  return root
}
