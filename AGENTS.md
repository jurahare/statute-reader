# 專案：雲端法條本（statute-reader）

## 1. 協作要求

1. 變更可以提交時，附上 Conventional Commits 格式的 commit message 供使用者參考，type、scope、description、body 全用英文。可獨立套用的變更拆成多個 commit。
2. **不要自行執行任何終端機指令**，只建立或編輯檔案。需要執行的指令請列在回覆中，並註明「請自行於 PowerShell 手動執行」。
3. 未實際執行過的內容，要明說「未驗證」，並列出使用者應檢查之處。

## 2. 專案目標

原則上供個人使用，但以組織 JuraHare 名義對外公開的**純靜態**法條查閱工具。

只收錄 `config/laws.config.ts` 指定的法規，資料來自法務部「全國法規資料庫」API。

UI 須對應三種使用情境：

1. 筆電全寬視窗（讀書，只開法條本）
2. 筆電對半開視窗（一半法條本，一半函授）
3. 手機（上課時用）

## 3. 技術棧（未經使用者同意不可更動）

| 項目      | 選擇                                                          |
| --------- | ------------------------------------------------------------- |
| Framework | Nuxt 4 + TypeScript                                           |
| 內容層    | `@nuxt/content` v3（`type: 'data'` collection，讀 JSON）      |
| 樣式      | Blades CSS（Pico fork，變數沿用 `--pico-*`）+ 自訂 `main.css` |
| 資料儲存  | Git 版控的 JSON（無資料庫、無後端）                           |
| 部署      | GitHub Pages，`nuxt generate` → `.output/public`              |
| 套件管理  | pnpm，版本以 `package.json` 的 `packageManager` 為準          |
| 流量統計  | Umami（`@nuxt/scripts`，僅 production）                       |

網站位於子路徑 `/statute-reader/`（`nuxt.config.ts` 的 `app.baseURL`），故連結請用 `NuxtLink`，不要寫死根路徑。

## 4. 資料同步與部署

- `sync-laws.yml`：每週日 12:00（UTC+8）執行 `pnpm sync`，有變動就提交，再明確啟動 `deploy.yml`。以 `GITHUB_TOKEN` 推送的 commit 不會觸發其他 workflow，所以不能省略這一步。
- `deploy.yml`：推送到 `main` 時建置並部署，也會執行 `prettier --check .`。
- `content/laws/*.json` 由同步腳本產生，**不要手動編輯**。

### API 備忘

| 項目               | 結論                                                                     |
| ------------------ | ------------------------------------------------------------------------ |
| 法律（含憲法）     | `https://law.moj.gov.tw/api/ch/law/json`                                 |
| 命令（含施行細則） | `https://law.moj.gov.tw/api/ch/order/json`，檔案較大，有法規查無時才下載 |
| 回傳格式           | ZIP，內含帶 BOM 的 JSON；不能依 pcode 單筆查詢                           |
| pcode              | 從 `LawURL` 的 `?pcode=` 解析                                            |
| 條文列             | `ArticleType`：`'C'` 為章節標題，`'A'` 為條文                            |
| 異動日期           | `LawModifiedDate`，格式 `YYYYMMDD`                                       |

### 已知陷阱

先前掉過的坑：

- 異動日期不變，內容仍可能改變（例如《憲法》曾只修訂標點），所以要比對內容，不能只比日期。
- 章節層級依「編章節款目」的字面判斷，不能依縮排。
- 《憲法》的款寫成「一　」（全形空格），其他法規寫成「一、」。
- 條號儲存時已正規化為「第15條之1」，不是 API 原本的「第 15-1 條」。
- 不同章會有同名標題（如「第1節　通則」），錨點 id 須由 `withAnchors()` 產生。
- 框架會在 `button`、`a` 上改寫 `--pico-color`，自訂按鈕的文字顏色請用 `inherit`。

儲存格式見 `content.config.ts` 與 `app/types/law.ts`，兩者須同步修改。

## 5. 程式慣例

- 取資料一律用 `queryCollection('laws')`，不要直接 `import` JSON。
- 清單只查需要的欄位（`useLawList()`）。查詢整份文件會把所有法規全文寫進每一頁的 payload。
- 目前的法規一律由 `useLaw()` 取得。**不要用模組層級的 `ref` 存放頁面狀態**，預渲染時各頁會互相污染。
- 解析、錨點、條號等邏輯放在 `app/utils/`，不要在元件內各寫一份。

## 6. UI 規格

### 斷點（固定值，不可更動）

| 模式 | 條件             | 佈局                                                      |
| ---- | ---------------- | --------------------------------------------------------- |
| 全寬 | `≥ 1100px`       | 三欄：法規目錄（220px）、主內容、章節索引（196px）        |
| 半寬 | `550px ~ 1099px` | 雙欄：法規目錄（220px）、主內容；章節索引改為頁內摺疊 TOC |
| 手機 | `< 550px`        | 單欄；改用底部導覽列與側滑 drawer                         |

### 各部分

- **主題**：預設跟隨系統；使用者手動切換後存入 `localStorage`。以 `data-theme` 切換，並由 `config/theme.ts` 的行內腳本在首次繪製前套用。
- **法規目錄（`LawSidebar.vue`）**：分類依 `categoryOrder` 排序、預設收合，自動展開目前法規所屬分類；頂部 sticky 搜尋框即時篩選法規名稱，並展開符合的分類。
- **章節索引（`ChapterIndex.vue`）**：列出章節標題，頂部可輸入條號，按 Enter 跳轉。
- **手機導覽（`MobileNav.vue`）**：目錄、搜尋、章節三鍵；目錄與搜尋共用左側 drawer，章節用右側。選定目的地、點 overlay 或按 Esc 即關閉。
- **項次**：條文有兩項以上才標示項次；只有一項時，即使其下有款、目也不標示。畫面與複製結果須一致。
- **資訊可及性**：可點擊的元素用 `button` 或連結，關閉的 drawer 須設 `inert`。

### 路由

- `/`：依分類列出收錄的法規
- `/law/[pcode]`：法規全文；條文錨點為 `article-第184條`，由 `articleId()` 產生

## 7. 使用者手動執行的指令

```powershell
pnpm install --frozen-lockfile
pnpm sync      # 修改 laws.config.ts 或同步邏輯後
pnpm generate  # 提交前確認可以建置
pnpm preview
pnpm format
```
