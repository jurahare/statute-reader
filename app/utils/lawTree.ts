import type { LawNode } from '../types/law'

/** 加上錨點 id 的節點；只有 heading 有 id */
export interface AnchoredNode extends LawNode {
  id?: string
  children: AnchoredNode[]
}

export interface HeadingLink {
  id: string
  name: string
  level: number
}

function slugify(text: string): string {
  return text.replace(/\s+/g, '-').replace(/[^\w\u4e00-\u9fff-]/g, '')
}

/**
 * 為每個章節標題加上頁內唯一的 id。
 * 同名標題（如各章的「第1節　通則」）第二個起加上 -2、-3；第一個維持原 id，既有連結不失效。
 */
export function withAnchors(nodes: LawNode[]): AnchoredNode[] {
  const seen = new Map<string, number>()

  function walk(list: LawNode[]): AnchoredNode[] {
    return list.map((node) => {
      if (node.type !== 'heading' || !node.name) return { ...node, children: walk(node.children) }
      const base = `h-${slugify(node.name)}`
      const count = (seen.get(base) ?? 0) + 1
      seen.set(base, count)
      const id = count === 1 ? base : `${base}-${count}`
      return { ...node, id, children: walk(node.children) }
    })
  }

  return walk(nodes)
}

/** 依文件順序列出所有章節標題，供章節索引使用 */
export function collectHeadings(nodes: AnchoredNode[]): HeadingLink[] {
  return nodes.flatMap((node) => {
    const nested = collectHeadings(node.children)
    if (!node.id || !node.name) return nested
    return [{ id: node.id, name: node.name, level: node.level ?? 0 }, ...nested]
  })
}
