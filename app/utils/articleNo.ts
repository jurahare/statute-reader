/** 條文區塊的 DOM id；`no` 為正規化後的條號，例如「第15條之1」 */
export function articleId(no: string): string {
  return `article-${no}`
}

/**
 * 將使用者輸入的條號轉為正規化條號；無法辨識時回傳 null。
 * 接受：184、15-1、15.1、15之1、第15條之1、第 15-1 條（全形數字亦可）。
 * 接受「.」是因為手機的數字鍵盤通常沒有「-」。
 */
export function parseArticleNo(input: string): string | null {
  const text = input.normalize('NFKC').replace(/\s+/g, '')
  const m = text.match(/^第?0*([1-9]\d*)條?(?:(?:之|[-.,])0*([1-9]\d*))?條?$/)
  if (!m) return null
  return m[2] ? `第${m[1]}條之${m[2]}` : `第${m[1]}條`
}
