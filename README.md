# Quiz Vault 題庫網站

搜尋歷屆考卷、閱讀 Markdown 題目、按題展開解答。首頁的關鍵字、頁碼和每頁筆數保存在網址，考卷頁可直接開啟或重新整理。網站預設使用繁體中文，並支援手機、平板和桌面。

## 技術與開發指令

使用 Vue 3、TypeScript、Vite、Vue Router、Axios、Lucide、markdown-it、KaTeX、highlight.js、DOMPurify 和 Vitest。Node.js 版本依 `package.json`，建議使用 Node.js 24.12 以上。

```sh
pnpm install
pnpm dev
pnpm test:unit --run
pnpm type-check
pnpm build
pnpm preview
```

`pnpm dev` 預設在 `http://localhost:5173`。開發前請在 Mockoon 啟動對應 API 環境，監聽 `http://localhost:3001`。前端透過 Vite 將 `/api` 原路徑轉送至 Mockoon 的 IPv4 loopback（`http://127.0.0.1:3001`）。

## 專案結構

```text
quiz-vault/
├── public/
├── src/
│   ├── api/                   # Axios 設定、考卷契約驗證與 API
│   ├── assets/styles/         # 網站樣式及 Markdown 排版
│   ├── components/
│   │   ├── common/            # 導覽、狀態、分頁及 Markdown
│   │   ├── home/              # 首頁展示、搜尋表單及列表
│   │   └── exam/              # 考卷資訊、題目、解答及題號導覽
│   ├── composables/           # 搜尋、考卷及題號操作
│   ├── layouts/
│   ├── router/
│   ├── types/
│   ├── utils/
│   │   └── __tests__/         # Vitest 分頁演算法測試
│   ├── views/                 # 首頁與考卷路由
│   ├── App.vue
│   └── main.ts
├── .env.development
├── .env.example
├── package.json
├── pnpm-lock.yaml
├── vite.config.ts
└── README.md
```

## 環境變數

| 變數 | 開發預設 | 用途 |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `/api/v1` | API 前綴。正式環境可用同源路徑，或使用如 `https://api.example.com/api/v1` 的完整 API URL。 |
| `VITE_MARKDOWN_IMAGE_BASE_URL` | `/` | 相對 Markdown 圖片路徑的解析基準。可使用 `/assets/questions/` 或絕對 URL。作為目錄使用時請保留結尾斜線。 |

Vite 會在建置時讀取 `VITE_*`。可在 CI 指定變數或建立 `.env.production.local`，變更後重新執行 `pnpm build`。這些變數會公開在瀏覽器端。

## API 契約

| 路徑 | 參數及回應 |
| --- | --- |
| `GET /api/v1/exams/all` | 傳入 `q`、`pageCount`（10、20、50）及 `page`（從 1 開始）。回應 `{ data, pagination }`，其中 `data` 包含 `{ name, PID }`。 |
| `GET /api/v1/exam/{id}` | `id` 來自列表的 `PID`。回應包含 `id`、`name`、`description`、`question_count` 與 `questions`。題目包含 `id`、`position`、`question_md`、`answer_md`、`points`。找不到考卷時回傳 HTTP 404。 |

清單、搜尋及分頁由後端處理。Mockoon 可依查詢參數配置條件式回應，用以下請求確認資料和 metadata 是否隨查詢改變。

```sh
curl 'http://127.0.0.1:3001/api/v1/exams/all?q=&pageCount=10&page=1'
curl 'http://127.0.0.1:3001/api/v1/exams/all?q=&pageCount=10&page=2'
curl 'http://127.0.0.1:3001/api/v1/exam/1'
```

### 分頁 metadata

| 欄位 | 用途 |
| --- | --- |
| `page`、`pageCount` | 實際回傳的頁碼和每頁筆數。 |
| `total` | 目前搜尋條件下的考卷總數。 |
| `totalPages` | 後端提供的總頁數。零筆結果時為 0。 |
| `hasPrevious`、`hasNext` | 上一頁和下一頁是否可用。 |

零筆結果以空陣列、`total: 0`、`totalPages: 0` 和兩個 `false` 旗標表示，首頁仍可調整每頁筆數。每頁可少於 `pageCount` 筆，前端仍根據旗標控制箭頭。若請求超出有效頁數且後端回傳空陣列，前端最多向最後有效頁重請一次。後端也可直接回傳已校正頁面的資料及有效 metadata。前端會驗證必要欄位、旗標及總數的相容性，並拒絕有效頁面卻沒有資料且總數大於零的回應。

## 搜尋與頁碼流程

1. 從路由讀取並正規化 `q`、`pageCount` 和 `page`。關鍵字和每頁筆數變更時回到第一頁。輸入搜尋使用 300ms debounce，Enter 和搜尋按鈕可立即送出。
2. 路由更新後，以 Axios 發出 HTTP 請求，並用 AbortController 取消過期請求。只有仍有效的請求可更新畫面。
3. 成功回應將列表與 metadata 作為同一份結果更新；後端若校正頁次或每頁筆數，使用 `router.replace` 同步 URL。
4. 載入或請求失敗時保留上次成功的結果及作用中頁碼，並顯示狀態。失敗時恢復結果對應的網址，「重新載入」會重試失敗的參數。
5. `getPaginationItems` 接受目前頁碼、總頁數和項目上限。總頁數小時顯示全部，較多時保留第一頁、最後一頁和以目前頁碼為中心的連續區段，靠近邊界時將可用空間留給該邊界的連續頁碼。省略號代表中間的間隔。桌面及平板預設上限 7，手機上限 5，箭頭另計。

## Markdown 及考卷

題目按 `position` 排序，分數透過題目配分加總。題目及展開的解答使用相同 renderer。KaTeX 處理行內和區塊公式，highlight.js 為常用程式語言上色，未註冊的語言以一般程式碼樣式顯示。相對圖片由指定基準解析，並延後載入。寬表格、程式碼與公式可在各自區域內捲動。

考卷頁的題號可分享為 `/exam/1#question-101` 這類網址。錨點使用 API 回傳的題目 ID，顯示文字使用題目順序。直接開啟網址時，頁面會在題目載入後定位。

Markdown 停用原始 HTML，輸出的 HTML、MathML 和 SVG 由 DOMPurify 清理。圖片來源限 HTTP 或 HTTPS，連結沿用當前分頁。解答隨考卷下載，前端收合僅控制顯示。若日後需要限制誰可以讀取答案，後端必須提供獨立的解答 API 和存取控制。

## 正式部署

建置完成後部署 `dist/`。請先處理 `/api/` 轉送，再對前端網址套用 SPA History Fallback。例如 Nginx 可使用以下設定。

```nginx
location /api/ {
    proxy_pass http://exam_backend;
}
location / {
    try_files $uri $uri/ /index.html;
}
```

`proxy_pass` 會保留 `/api/v1` 路徑。若設定了跨網域的 `VITE_API_BASE_URL`，後端需開放網站來源的 CORS。`pnpm preview` 用於本機預覽建置結果，正式 API 請由部署平台轉送或於建置時指定可存取的 API Base URL。

## 已知限制

- Mockoon 若只回傳固定 Response，能檢查 HTTP 契約及畫面渲染。驗證實際搜尋與分頁需要會依查詢改變資料及 metadata 的 Mockoon 設定，或正式後端。
- 後端需維持考卷的 `PID` 唯一且可對應詳情，並確保同份考卷的題目 ID 唯一、題數和題目陣列一致。
