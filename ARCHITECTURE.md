# 生活實驗室架構

本文件是檔案位置與依賴的導覽，規範權重及閱讀順序見 `AGENTS.md`。內容依目前檔案整理，更新頁面或共用依賴時同步核對。

## 專案結構

```text
laboratory/
├── AGENTS.md、ARCHITECTURE.md   工作指引與架構
├── PRODUCT.md、DESIGN.md、DESIGN_SYSTEM.md
├── .impeccable/design-full.md 首頁設計詳稿
├── index.html                  首頁與作品入口
├── home-buying/、investment/、english/、reading/
├── fire/、rebalance/、inspiration/、fertility/
├── assets/                     共用及子專案資源
├── app.mjs、styles.css、*-engine.mjs  購屋介面與運算
├── data/                       購屋資料
├── scripts/、tools/            更新與維護工具
├── test/                       功能測試
└── .github/workflows/          資料更新與自動化
```

這是多頁式網站。根目錄的 `app.mjs`、`styles.css` 與購屋相關引擎供購屋頁使用，並非全站入口。首頁連結和狀態以 `index.html` 現況為準。

## 各子專案參考檔案

各列的 CSS 和程式是專案專屬入口或實作。共用規範和共用資源另見下節。每個作品的 `DESIGN.md` 說明該作品專屬設計，並依 `AGENTS.md` 與全站規範共同使用。點選下表的作品名稱可閱讀。

| 子專案 | 頁面與筆記 | 專屬設計與功能 | 其他參考 |
| --- | --- | --- | --- |
| [購屋紅綠燈](home-buying/DESIGN.md) | `home-buying/index.html`、`home-buying/notes.html` | `styles.css`、`assets/home-buying-nav.css`、`app.mjs`、根目錄相關 `*-engine.mjs` | `VIEWING_NOTES_SCHEMA.md`、`data/`、`test/` |
| [投資發大財](investment/DESIGN.md) | `investment/index.html`、`investment/notes.html` | `assets/investment/toolkit.css`、`assets/investment/app.mjs` | `assets/investment/` 其他模組及 `test/` |
| [一天一英文](english/DESIGN.md) | `english/index.html`，目前為點子本 | `assets/planner.mjs`、`assets/planner-data.mjs` | 共用筆記樣式及測試 |
| [翻頁之後](reading/DESIGN.md) | `reading/index.html`、`reading/notes.html` | 主頁內嵌樣式和腳本 | `reading/data.json`、`reading/covers/`、`scripts/reading-sync.mjs` |
| [自由生活計畫](fire/DESIGN.md) | `fire/index.html` | `assets/fire/retirement.css`、`assets/fire/app.mjs` | `assets/fire/` 計算模組及 `test/` |
| [投資調節室](rebalance/DESIGN.md) | `rebalance/index.html` | `assets/rebalance/rebalance.css`、`assets/rebalance/app.mjs` | `assets/rebalance/engine.mjs`、`test/` |
| [靈感追蹤站](inspiration/DESIGN.md) | `inspiration/index.html` | `assets/inspiration.css`、`assets/inspiration.mjs` | `tools/` 相關資料維護工具 |
| [好運小日子](fertility/DESIGN.md) | `fertility/index.html` | `assets/fertility.css`、`assets/fertility.mjs`、`assets/fertility-engine.mjs` | `test/fertility-engine.test.mjs` |

各子專案設計文件依目前本機實作整理，標明用途、介面、參考檔案與驗證重點。改動作品時，需同時核對其文件、程式現況與全站規範。

## 共用資源與引用

`assets/journal.css` 提供首頁與多個子專案的共用版面。`assets/controls.css` 實作 `DESIGN_SYSTEM.md` 的共用表單規格。`assets/theme.js` 處理主題。`assets/planner.mjs` 和 `assets/planner-data.mjs` 供專案點子本使用。

下表記錄頁面直接載入的共用資源。專屬 CSS 與程式見上一節，實際 CSS 優先順序仍需依頁面載入順序及選擇器判斷。

| 頁面 | journal.css | controls.css | theme.js | planner.mjs |
| --- | --- | --- | --- | --- |
| `index.html` | ✓ | ✓ | ✓ | — |
| `home-buying/index.html` | — | ✓ | ✓ | — |
| `home-buying/notes.html` | ✓ | ✓ | ✓ | ✓ |
| `investment/index.html` | ✓ | ✓ | ✓ | — |
| `investment/notes.html` | ✓ | ✓ | ✓ | ✓ |
| `english/index.html` | ✓ | ✓ | ✓ | ✓ |
| `reading/index.html` | ✓ | — | ✓ | — |
| `reading/notes.html` | ✓ | ✓ | ✓ | ✓ |
| `fire/index.html` | ✓ | ✓ | ✓ | — |
| `rebalance/index.html` | ✓ | ✓ | ✓ | — |
| `inspiration/index.html` | ✓ | — | ✓ | — |
| `fertility/index.html` | — | — | ✓ | — |

`fire` 與 `rebalance` 頁面在專屬 CSS 後載入 `controls.css`。`reading` 主頁、`inspiration` 和 `fertility` 未直接載入 `controls.css`。閱讀搜尋欄與週期表單已在專屬樣式中調整欄位尺寸，仍需在瀏覽器檢查實際樣式與完整的共用規範。

## 已知文件落差

- 購屋、投資、閱讀有獨立點子本，英文入口直接進點子本。自由生活計畫與投資調節室的筆記連結指向作品，靈感追蹤站指向頁內規劃，好運小日子目前未列筆記按鈕。
- `assets/lab.css` 在目前的 12 個 HTML 頁面中沒有直接引用，處理前仍應檢查其他引用與用途。
