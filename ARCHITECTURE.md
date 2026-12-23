# 生活實驗室架構

規範權重與閱讀順序見 [AGENTS.md](AGENTS.md)。本頁記錄網站入口、專案文件及目前共用資源，變更頁面或依賴時同步核對。

## 專案結構

這是多頁式靜態網站。首頁 `index.html` 列出八個作品及各自筆記入口。根目錄 `app.mjs`、`styles.css` 與購屋相關引擎供購屋頁使用。`data/`、`scripts/`、`tools/` 和 `.github/workflows/` 管理資料與自動更新，`test/` 包含功能測試。

共用色票由 `assets/palette.css` 提供，`assets/site-header.css` 與 `scripts/site-header.mjs` 管理共用頁首。`assets/journal.css` 提供首頁與多數筆記版面，`assets/controls.css` 提供表單規格，`assets/theme.js` 管理主題，`assets/planner.mjs` 和 `assets/planner-data.mjs` 實作各作品點子本。

## 八個子專案

| 作品及設計規範 | 作品頁 | 獨立點子本 | 專屬樣式與程式 |
| --- | --- | --- | --- |
| [購屋紅綠燈](home-buying/DESIGN.md) | [home-buying/index.html](home-buying/index.html) | [home-buying/notes.html](home-buying/notes.html) | `styles.css`、`app.mjs`、根目錄購屋引擎 |
| [投資發大財](investment/DESIGN.md) | [investment/index.html](investment/index.html) | [investment/notes.html](investment/notes.html) | `assets/investment/` |
| [一天一英文](english/DESIGN.md) | [english/listening/index.html](english/listening/index.html) | [english/notes.html](english/notes.html) | `english/listening/`，含 Service Worker 與離線資源 |
| [翻頁之後](reading/DESIGN.md) | [reading/index.html](reading/index.html) | [reading/notes.html](reading/notes.html) | 頁面內嵌樣式和腳本、`reading/data.json` |
| [自由生活計畫](fire/DESIGN.md) | [fire/index.html](fire/index.html) | [fire/notes.html](fire/notes.html) | `assets/fire/` |
| [投資調節室](rebalance/DESIGN.md) | [rebalance/index.html](rebalance/index.html) | [rebalance/notes.html](rebalance/notes.html) | `assets/rebalance/` |
| [靈感追蹤站](inspiration/DESIGN.md) | [inspiration/index.html](inspiration/index.html) | [inspiration/notes.html](inspiration/notes.html) | `assets/inspiration.css`、`assets/inspiration.mjs` |
| [好運小日子](fertility/DESIGN.md) | [fertility/index.html](fertility/index.html) | [fertility/notes.html](fertility/notes.html) | `assets/fertility.css`、`assets/fertility.mjs`、`assets/fertility-engine.mjs` |

八個作品各有獨立的點子本。英文舊入口 `english/index.html` 會轉往聽力練習，另有 `english/listening/roots.html` 與 `english/listening/video.html`。

## 共用資源的直接引用

下表根據 HTML 的直接引用整理。`—` 表示沒有直接引用，英文練習使用自身的 `listening/theme.js`。實際優先順序依 CSS 載入順序、選擇器與執行環境判斷。

| 頁面 | journal.css | controls.css | theme.js | planner.mjs |
| --- | --- | --- | --- | --- |
| `index.html` | ✓ | ✓ | ✓ | — |
| `english/index.html` | — | — | ✓ | — |
| `english/notes.html` | ✓ | ✓ | ✓ | ✓ |
| `fertility/index.html` | — | — | ✓ | — |
| `fertility/notes.html` | ✓ | ✓ | ✓ | ✓ |
| `fire/index.html` | ✓ | ✓ | ✓ | — |
| `fire/notes.html` | ✓ | ✓ | ✓ | ✓ |
| `home-buying/index.html` | — | ✓ | ✓ | — |
| `home-buying/notes.html` | ✓ | ✓ | ✓ | ✓ |
| `inspiration/index.html` | ✓ | — | ✓ | — |
| `inspiration/notes.html` | ✓ | ✓ | ✓ | ✓ |
| `investment/index.html` | ✓ | ✓ | ✓ | — |
| `investment/notes.html` | ✓ | ✓ | ✓ | ✓ |
| `reading/index.html` | ✓ | — | ✓ | — |
| `reading/notes.html` | ✓ | ✓ | ✓ | ✓ |
| `rebalance/index.html` | ✓ | ✓ | ✓ | — |
| `rebalance/notes.html` | ✓ | ✓ | ✓ | ✓ |
| `english/listening/index.html` | — | — | — | — |
| `english/listening/roots.html` | — | — | — | — |
| `english/listening/video.html` | — | — | — | — |

`fire` 與 `rebalance` 的共用欄位 CSS 在作品及頁首樣式之後載入。`reading`、`inspiration`、`fertility` 主頁未直接載入 `controls.css`。閱讀搜尋欄與週期表單在專屬樣式中調整了尺寸，仍需以實際畫面核對完整共用規範。

共用緊湊作品開場模板位於 `assets/site-header.css`，目前由投資、英文三個練習頁、自由生活、投資調節、靈感與好運小日子採用。新作品的結構、間距和說明入口見 [設計規範](DESIGN.md#typography)。英文快取與離線下載包需隨相關資源版本更新。

## 維護與驗證

- 修改共用色票、頁首或主題時，核對首頁、八個作品、筆記頁及英文練習。執行 `node scripts/site-header.mjs --check`。
- 作品規範由各專案 `DESIGN.md` 補充，資料與計算以對應程式、測試及資料結構文件為準。
- 修改英文離線網頁資源時，核對 `english/listening/sw.js` 快取、資源版本與下載包。
- `assets/lab.css` 是否使用應先全域檢索，不依檔名判斷。
