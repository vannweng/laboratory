# 生活實驗室

生活實驗室收錄生活主題的練習作品。網站採用多頁式架構，首頁以「The Quiet Index」呈現單欄作品目錄，使用米白背景、深灰咖文字、橘紅強調色、細分隔線與簡潔排版。首頁設計目標避免裝飾性插畫。各作品保有自己的介面與功能。

## 目錄

- [文件與設計規範](#文件與設計規範) · [閱讀順序與權重](#閱讀順序與權重) · [設計方向與共用元件](#設計方向與共用元件)
- [八個作品、點子本與設計規範](#八個作品點子本與設計規範) · [作品入口與功能](#作品入口) · [專案點子本](#專案點子本)
- [自由生活計畫](#自由生活計畫) · [投資發大財工具包](#投資發大財工具包) · [翻頁之後與 Notion 書架](#翻頁之後notion-書架) · [購屋紅綠燈](#購屋紅綠燈中和區預售屋試行版)
- [專案結構與共用資源](#專案結構與共用資源) · [啟動](#啟動) · [購屋資料更新與判讀](#購屋資料更新與判讀) · [位置與周邊設施快照](#位置與周邊設施快照) · [驗證](#驗證)

## 文件與設計規範

本 README 是文件與作品導覽，詳細規則以各領域的正式文件為準。下表中的 Level 方便查找文件，實際衝突處理與適用範圍依 [AGENTS.md](AGENTS.md) 判斷。

| 層級 | 文件 | 用途與適用範圍 |
| --- | --- | --- |
| Level 0 | [AGENTS.md](AGENTS.md) | 工作方式、閱讀順序、各領域依據與衝突處理。 |
| Level 1 | [ARCHITECTURE.md](ARCHITECTURE.md) | 八個作品、入口、檔案依賴、共用資源載入情況及已知落差。 |
| Level 1 | [PRODUCT.md](PRODUCT.md) | 網站定位、產品方向與作品目標。 |
| Level 2 | [DESIGN.md](DESIGN.md) | 首頁與全站共用視覺方向、亮暗色、字體、頁首與作品清單。 |
| Level 2 | [首頁設計詳稿](.impeccable/design-full.md) | 補充首頁設計細節，同一項與 DESIGN.md 不一致時以 DESIGN.md 為準。 |
| Level 2 | [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) | 首頁、所有作品與筆記頁的共用表單、控制元件及驗收標準。 |
| Level 3 | [八個子專案設計規範](#八個作品點子本與設計規範) | 各作品專屬的版面、互動、狀態與維護重點。 |
| 其他參考 | [README.md](README.md) · [TODO.md](TODO.md) · [看屋筆記資料結構](VIEWING_NOTES_SCHEMA.md) | 功能與操作說明、待辦，以及購屋紀錄的資料結構。 |

### 閱讀順序與權重

1. 先讀 [AGENTS.md](AGENTS.md) 和 [ARCHITECTURE.md](ARCHITECTURE.md)，確認任務範圍與受影響檔案。
2. 涉及產品定位、作品入口或狀態時，閱讀 [PRODUCT.md](PRODUCT.md) 並核對首頁 [index.html](index.html) 的現況。
3. 涉及首頁或全站共用視覺時，閱讀 [DESIGN.md](DESIGN.md) 和相關的 [首頁設計詳稿](.impeccable/design-full.md)。
4. 涉及表單或控制元件時，閱讀 [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)、[共用控制元件樣式](assets/controls.css) 與目標頁的實際載入順序。
5. 涉及個別作品時，再閱讀其 [子專案設計規範](#八個作品點子本與設計規範)、實際頁面、樣式、程式與相關測試。若有適用的下層 `AGENTS.md`，也須一併閱讀。
6. 依需要查閱本 README、待辦、資料結構及測試，確認設計目標和目前實作是否一致。

使用者當前明確指示及上層系統規則優先。子專案可保有自己的版面、特色和語意狀態色，共用表單與控制元件仍須遵守全站規範。遇到文件衝突時，先確認各文件適用範圍，再依 [AGENTS.md 的領域權重](AGENTS.md#規範權重與衝突處理)判斷。程式與畫面代表目前實際狀態，不一定等於規範目標，已知差異見 [共用資源的直接引用](ARCHITECTURE.md#共用資源的直接引用)。

### 設計方向與共用元件

- 全站以「翻頁之後」為暖色系方向。亮版使用米白紙底、深灰咖文字及橘紅至酒紅強調色，暗版使用深灰咖底、米白文字及較亮的橘紅強調色。圖表、警示和月曆可保留必要的語意狀態色。具體色票以 [assets/palette.css](assets/palette.css) 和 [DESIGN.md](DESIGN.md#colors) 為準。
- 首頁採單欄作品索引，以留白、細線、字級和對齊建立層次。作品頁保留個別內容與版面，並依 [共用頁首規範](DESIGN.md#navigation)提供返回與點子本入口。
- 表單一般單行欄位高 44px、輸入字級 16px、欄位標題 12px。焦點、禁用、錯誤和唯讀狀態，以及組合欄位和例外條件，詳見 [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)。
- 介面驗收應依變更範圍檢查手機與桌面、亮暗模式、對比、鍵盤焦點和操作。表單規範列出 320、390、768、1440px 的檢查寬度，並要求避免整頁水平溢出。
- [assets/theme.js](assets/theme.js) 管理共用亮暗主題，[assets/site-header.css](assets/site-header.css) 與 [scripts/site-header.mjs](scripts/site-header.mjs) 管理共用頁首，[assets/journal.css](assets/journal.css) 提供首頁及多數筆記頁版面。英文聽力使用自己的主題程式。實際引用與已知差異請查 [ARCHITECTURE.md](ARCHITECTURE.md#共用資源的直接引用)。

## 八個作品、點子本與設計規範

每個作品都有獨立的作品頁、點子本和 Level 3 設計文件。點選下表可直接查看對應檔案。

| 子專案 | 作品頁 | 獨立點子本 | 設計規範 |
| --- | --- | --- | --- |
| 購屋紅綠燈 | [home-buying/index.html](home-buying/index.html) | [home-buying/notes.html](home-buying/notes.html) | [home-buying/DESIGN.md](home-buying/DESIGN.md) |
| 投資發大財 | [investment/index.html](investment/index.html) | [investment/notes.html](investment/notes.html) | [investment/DESIGN.md](investment/DESIGN.md) |
| 一天一英文 | [english/listening/index.html](english/listening/index.html) | [english/notes.html](english/notes.html) | [english/DESIGN.md](english/DESIGN.md) |
| 翻頁之後 | [reading/index.html](reading/index.html) | [reading/notes.html](reading/notes.html) | [reading/DESIGN.md](reading/DESIGN.md) |
| 自由生活計畫 | [fire/index.html](fire/index.html) | [fire/notes.html](fire/notes.html) | [fire/DESIGN.md](fire/DESIGN.md) |
| 投資調節室 | [rebalance/index.html](rebalance/index.html) | [rebalance/notes.html](rebalance/notes.html) | [rebalance/DESIGN.md](rebalance/DESIGN.md) |
| 靈感追蹤站 | [inspiration/index.html](inspiration/index.html) | [inspiration/notes.html](inspiration/notes.html) | [inspiration/DESIGN.md](inspiration/DESIGN.md) |
| 好運小日子 | [fertility/index.html](fertility/index.html) | [fertility/notes.html](fertility/notes.html) | [fertility/DESIGN.md](fertility/DESIGN.md) |

英文舊入口 [english/index.html](english/index.html) 會轉往聽力練習，另有 [每日字根](english/listening/roots.html) 與 [影片練習頁](english/listening/video.html)。作品檔案及共用資源的完整對照見 [ARCHITECTURE.md](ARCHITECTURE.md)。

## 專案結構與共用資源

```text
laboratory/
├── index.html                  首頁與八個作品入口
├── AGENTS.md                   工作指引與規範權重
├── ARCHITECTURE.md             專案架構與共用資源
├── PRODUCT.md                  產品定位
├── DESIGN.md                   首頁與全站視覺方向
├── DESIGN_SYSTEM.md            共用表單與控制元件
├── .impeccable/design-full.md  首頁設計詳稿
├── home-buying/ investment/ english/ reading/
├── fire/ rebalance/ inspiration/ fertility/
│                               八個作品頁、點子本及專屬設計文件
├── assets/                     共用樣式、主題、點子本及部分作品程式
├── data/                       網站使用的資料快照
├── scripts/                    頁首產生、資料同步與更新腳本
├── test/                       功能與計算測試
├── tools/                      輔助工具
└── .github/workflows/          自動更新與部署工作流程
```

購屋相關的 [app.mjs](app.mjs)、[styles.css](styles.css) 和計算引擎位於根目錄。修改共用頁首後可執行 `node scripts/site-header.mjs --check` 檢查一致性。修改英文離線資源時，應一併核對快取、版本及下載包，詳見 [維護與驗證](ARCHITECTURE.md#維護與驗證)。

## 作品入口

- `/` 是生活實驗室首頁，列出八個作品與目前狀態。
- `/home-buying/` 是購屋紅綠燈，提供開價判讀、建案觀察、趨勢分析與看屋筆記。專案點子本位於 `/home-buying/notes.html`。
- `/investment/` 是投資發大財，提供資產配置、情境模擬與手動期權工具。點子本位於 `/investment/notes.html`。
- `/english/listening/`：一天一英文，影片選段與逐句聆聽工具。片段可按 A0、A1、A2 分類，並在此瀏覽器保存存檔時間與逐句背誦進度。「今天練 3 句」會從已存片段選出未背的句子，可在當天接續練習。「隔天回想 1 句」會挑較久沒複習的已背句子，想不起來可以標回未背。舊入口 `/english/` 會轉往工具。
- `/english/listening/roots.html`：每日字根。依裝置日期輪替參考小工具的 61 組單字，可切換 A1、A2，複習前後組別與顯示繁中意思。每天可以從當日三個單字留一個書籤，隔天先猜中文再點眼睛確認。單字與發音圖示都會開啟劍橋字典，可在字典聽發音與查閱。
- `/english/notes.html` 是一天一英文的專案點子本。
- `/reading/` 是翻頁之後，呈現從 Notion 同步的書、電影與影劇書架。點子本位於 `/reading/notes.html`。
- `/fire/` 是自由生活計畫，提供微退休試算。
- `/rebalance/` 是投資調節室，使用手動輸入資料預覽台美資產配置與交易條件。
- `/inspiration/` 是靈感追蹤站，整理追蹤清單與新消息，頁內 `#next` 為下一步規劃。
- `/fertility/` 是好運小日子，提供週期、基礎體溫與排卵試紙紀錄。頁首顯示依週期狀態產生的建議與受孕窗口規劃。排卵日優先採用體溫「三高於六低」，其次試紙陽性與週期推算，已完成週期的體溫可用於估計個人黃體期。計算集中在 `assets/fertility-engine.mjs`，測試位於 `test/fertility-engine.test.mjs`。

八個作品各有 `notes.html` 專案點子本，首頁的筆記圖示及作品頁的「專案筆記」通往對應頁面。

購屋作品沿用既有瀏覽器儲存鍵，同一網址來源下的觀察列表與筆記仍可讀取。購屋資料網址依模組位置解析，支援部署在子路徑。

## 專案點子本

各作品的點子本可編輯「方向與目標」，並在「點子與靈感」用輸入框搭配「＋」或 Enter 新增，逐則編輯、勾選完成與刪除。最後刪除的點子可在本次頁面中按「復原」找回。所有修改和尚未加入的輸入草稿都會自動儲存，也可手動儲存或下載 checkbox Markdown 備份。勾選狀態會保留，點子仍維持原位置。

每個專案使用獨立的 `life-lab-project-notes-v2:<project>` 儲存鍵。首次開啟若只有舊版 `life-lab-project-notes-v1:<project>` 筆記，會依換行轉為條列；保留原有方向與各行文字，並保留舊版原始儲存值。既有條列資料缺少完成狀態時會預設為未勾選，並保留原文字及位置。新版格式無法讀取時不會用舊版覆蓋它，仍提供原始備份。

筆記只存在目前瀏覽器的同一個網址來源，不會跨裝置同步。本機預覽與 GitHub Pages 是不同來源；網站程式發布時不會帶走瀏覽器裡的筆記，可下載備份後複製文字到另一個來源。若瀏覽器拒絕儲存或容量不足，頁面會提示下載備份；既有筆記格式無法讀取時會保留原始資料並提供原始備份。

手動發布規則維持原設定，只有使用者明確說「更新至 GitHub」後，才推送本機變更與發布。既有 GitHub Actions 亦可能依排程或觸發條件更新資料、提交變更及發布，詳見 `.github/workflows/`。

## 自由生活計畫

微退休試算。快速模式只填目前年齡、每月生活費、微退休後每月收入、目前存款與投資、每月可存五項，頁首直接回答「需要約多少錢（今天的錢）」與「照現在的存法約幾歲可以開始」，並顯示目前完成比例。

- 所有金額以今天的購買力表示：年報酬率先換算成實質報酬率，生活費、收入與存款都視為隨通膨調整。以月為單位計算，提領在月初、存款在月底。
- 需要的金額分兩段：過渡期（開始微退休到開始月領）每月補「生活費 − 微退休收入」；月領後每月補「生活費 − 勞保與勞退月領」，再加上一次性大支出。
- 「怎樣可以更早開始」比較每月多存 5,000 元、微退休收入多 1 萬元、生活費少 5,000 元各能提早多久；「報酬率不同時」並列 3%／5%／7% 三種情境；「想在幾歲開始」列出各起始年齡需要的金額、照現在存法屆時的資產與每月需存。
- 進階設定（預設收起）：年報酬率、通膨率、規劃用到年齡、是否計入勞保與勞退（開始月領年齡與每月合計）、一次性大支出，以及花本金／留存本金兩種規劃方式。留存本金需要年報酬率高於通膨率。
- 計算集中在 `assets/fire/microretire.mjs`，測試在 `test/fire-microretire.test.mjs`。設定存在 `life-lab-fire-plan-v2`，第一次開啟會沿用舊版 `life-lab-fire-plan-v1` 的年齡、生活費、資產、報酬與通膨設定。可下載 Markdown 試算報告。

## 投資發大財工具包

沿用首頁的米白／深灰咖亮暗版，以 A 配置與 B 期權頁籤切換。`assets/investment/portfolio.mjs` 與 `options.mjs` 都是純計算模組；網頁直接呼叫函式，不需要 HTTP API 或後端。首頁主要入口開啟工具，右側筆記 icon 開啟獨立點子本。

### A 資產配置再平衡與情境模擬

- 使用者可編輯組合、現金、每月投入、商品原交易幣別、TWD 市值、商品內部目標比例及情境年化報酬，並新增、刪除與復原商品。原幣別改為下拉選單，TWD／USD／USDT 置頂，另提供常用法幣與 USDC；新增商品預設 USD，既有或匯入幣別保留。預設為討論中的 70／30、每月投入 10,000 元、5 個百分點門檻及 VOO／BTC／0050 範例。
- `previewRebalance(input)` 對應 A-3 JSON：總投資／總資產與目標的絕對偏離嚴格大於門檻才觸發。商品內部偏離不會獨立觸發；始終提供回到精確目標的理論明細，未觸發時 `suggested_total_trade` 為 0、`suggested_trades` 為空。交易以 TWD 金額表示，尚未換算交易股數。淨買賣與總買進／總賣出分開顯示，避免誤認商品間的對沖交易。
- `previewContribution(input, amount)` 將新資金先列入現金，以投入後總資產計算目標。只使用本次新增資金，最多買進至總投資缺口，再按各商品正缺口分攤；剩餘留作現金，不會為了投入而賣出。正常 70／30 新增一萬元即買進七千、留下三千。若仍超過門檻，另外標示既有資金仍需再平衡；此預覽不改寫目前持倉。
- `simulatePortfolio(input)` 對應 A-4：第 0 月依目標配置初始化，使用 `(1 + annual_return) ** (1 / 12)` 的有效月複利因子；每月先計算報酬、月底加入新資金並分配，再檢查門檻。觸發時回到精確的投資、現金與各商品目標，買賣不增加總資產。支援 5／10／20 年 UI 選項（匯入 1–50 年亦支援），折線圖、逐年表及逐月 CSV。
- 金額以 BigInt 整數 TWD 分計算，比例以十億分之一儲存；有效月因子量化為 12 位小數，每月金額四捨五入。目標與新增資金分配採最大餘數法，確保分攤總和守恆。總資產、累積投入本金、損益與現金比例逐月分開記錄。總資產歸零時現金比例為 `null`，顯示「—」。
- 所有 TWD 輸入欄位顯示千分位逗號，右側原生上下箭頭以一千元增減；其他數值欄位統一箭頭樣式，百分比與百分點欄位以 1 為調整單位。計算、儲存及 JSON 匯出使用不含逗號的數值。
- 比例合計、金額精度、非負數、重複商品、基準幣別及支援模式均驗證。不含真實報價、匯率、費稅、波動模型或自動交易；固定年化報酬均為使用者情境假設。

### B 手動期權策略

- 訊號可選 Nasdaq-100（NDX）或 QQQ，期間 20／60／252 個交易日，預選 60；預選觀察 NDX、回落 3%。進場商品固定為標準 QQQ Call。切換觀察標的時會清空該標的報價與歷史資料，避免混用。
- 高點可手動輸入並清楚標為期間未驗證；也可匯入 `date,close` CSV，取報價美東日期之前最近 N 筆收盤資料的高點，拒絕日期重複、週末、無效價格與資料不足。CSV 必須由使用者確認交易日資料完整及價格口徑一致，工具不補齊缺漏或自動抓行情。
- 報價手動輸入；空白報價時間預填本地當下日期時間，更新目前價格或權利金時同步更新，可手動改成實際報價時間；已儲存的報價時間保留，避免把舊行情當成新報價。本頁按檢查才比對條件；超過 15 分鐘標為待更新。同一組標的／期間／門檻在價格回到門檻以上後才重設回落提醒。頁面關閉不會排程或推播。
- 約 90 個曆日、價外 5% 的日期／履約價只提供合約搜尋參考，不假造掛牌期權鏈。
- 持倉手動輸入口數、履約價、到期日、平均買入與目前每股權利金及報價時間，顯示 +100% 停利與 -30% 停損（可編輯）、USD 成本與損益、到期日提醒。以標準 100 股乘數計算；一口不能平倉一半，奇數口數的向下取整僅供確認。剩餘部位出場規則須自行決定。停損提醒不保證成交價，也不會送單。

### 工具儲存與備份

工具使用獨立的 `life-lab-investment-toolkit-v1`，包含尚未完成的表單草稿、期權觀察資料及提醒紀錄。設定修改後自動儲存，可匯入／匯出完整配置 JSON，亦可下載／還原包含兩個工具的完整備份。匯入與重設會先確認取代，既有專案筆記儲存鍵不變。損壞或不支援的工具資料不會被範例覆蓋，提供原始下載；儲存失敗時提示下載備份並保留畫面輸入。資料僅限同一瀏覽器與來源，無跨裝置同步。

`test/investment-portfolio.test.mjs` 包含 A–E 驗收、門檻邊界、商品內部偏離、新資金分配、整數分攤、逐月本金／損益守恆、有效月複利與負報酬／歸零案例。`test/investment-options.test.mjs` 驗證期間、高點計算、時間、權利金停利停損、口數與到期條件。

## 翻頁之後：Notion 書架

手機優先的立體書架。工具書、小說、電影、影劇各一層，點書脊抽出介紹卡；未讀有書腰與透明書套、閱讀中有緞帶書籤或便利貼、已讀會變舊。

### 資料同步

- `scripts/reading-sync.mjs` 讀取四個 Notion 資料庫，輸出 `reading/data.json` 與 `reading/covers/`。資料庫 ID 與欄位名稱對應在 `scripts/reading.config.json`（ID 不是機密）。
- 欄位依名稱比對，沒有的欄位網站上就不顯示。心得取「心得」欄位，沒有時讀頁面內文；狀態依 Notion 狀態欄的分組（未開始／進行中／完成）判斷。
- 封面依序取：「封面」檔案欄位 → 頁面封面 → 自動查詢（電影／影劇用 TMDB，書用 Google Books），再取主色當書脊顏色；都沒有時依書名產生顏色。
- `.github/workflows/reading-sync.yml` 每 6 小時執行，資料有變化才提交，推送後 GitHub Pages 自動部署；也可在 Actions 頁手動執行。
- GitHub Secrets：`NOTION_TOKEN`（必填）、`TMDB_TOKEN`、`GOOGLE_BOOKS_KEY`（選填，用於封面）。未設定 `NOTION_TOKEN` 時排程會略過，不會失敗。

### 本機執行

```bash
npm install --no-save --no-package-lock sharp@0.33.5
node --env-file=.env scripts/reading-sync.mjs     # .env 內放 NOTION_TOKEN=…
node scripts/reading-sync.mjs --mock              # 不連 Notion，用 test/fixtures/ 的模擬資料
```

## 購屋紅綠燈：中和區預售屋試行版

### 資料來源與自動更新（第二階段）

- 預售屋與中古屋／成屋都改由 `scripts/update-moi-data.py` 從內政部實價登錄開放資料產生：下載最近 17 季季報與「本期」資料，篩出中和區住宅（住宅大樓、華廈、公寓，主要用途為住家），排除親友、急買急賣、頂樓加蓋等特殊交易與車位價格未分開的成交，保留近四年。輸出 `data/zhonghe-presale.json`（預售屋，含建案名稱）與 `data/zhonghe-resale.json`（中古屋與成屋，含棟別、完工年份、樓層）。筆數異常時不覆寫原檔。舊的 `scripts/update-data.py`（新北市資料集）保留備用。
- `.github/workflows/home-data.yml` 在每月 2、12、22 日自動執行（內政部每月 1、11、21 日更新），測試通過且資料有變化才提交，推送後 GitHub Pages 自動部署；也可在 Actions 頁手動執行。
- 「開價判讀」可切換預售屋／中古屋。中古屋依序找同一棟、同路段且屋齡相差 5 年內、其他路段屋齡相近（最多 30 筆）的成交，修正樓層、屋齡與時間（`resale-engine.mjs`，路段固定效果迴歸；電梯大樓與公寓分開估計）。一樓常有店面溢價，只與一樓比較。
- 「趨勢分析」新增「中和整區行情」：中古大樓／華廈、中古公寓、預售屋每季單價中位數與成交量，與去年同季比較後給出量價判讀（`district-engine.mjs`）。最新成交日往前 45 天內結束的季別視為申報中，不拿來比較。開價判讀結果也會附上同類型的整區時機參考。
- 測試：`test/resale-engine.test.mjs`。

### 出價建議（2026-11 改版）

「開價判讀」輸入每坪開價、房屋坪數、樓層（建議填）與車位價（選填），回答「這間最多該出多少」：

- 先用本案近三年、房屋坪數相差 25% 以內的成交；本案少於 6 筆時，加入基地 500 公尺內同類型建案。
- 每筆成交修正到你的樓層與資料快照日：樓層差與時間變化用「同一建案內」不同樓層、不同月份的成交差異估計（固定效果迴歸），不會混入建案之間的價位差。
- 修正後價格的第 35 百分位為目標價、中位數為行情價、第 65 百分位為離場價；開價 ≤ 目標價綠燈、≤ 離場價黃燈、其餘紅燈，並換算總價差。
- 信心程度：本案 ≥ 15 筆且最近一筆在 9 個月內為高、本案 ≥ 6 筆為中、需借用附近建案為低、全部少於 5 筆不判燈。
- 「買得起嗎？」以自備款、家庭年收入、其他貸款、利率、年期與貸款成數，算出可負擔總價上限（月付不超過月收入三分之一，並預留 3% 稅費雜支），並檢查這次開價的現金需求、月付與負擔率。設定存在 `zhonghe-afford-v1`。
- 結果可一鍵加入觀察列表（記下開價、樓層與目標價，存在 `zhonghe-offers-v1`），或帶入看屋筆記。
- 計算在 `offer-engine.mjs` 與 `afford-engine.mjs`，測試在 `test/offer-engine.test.mjs`。觀察列表的便宜／昂貴界線同步改為第 35／65 百分位。
- 官方 CSV 中部分非 Big5 字會變成「?」，`scripts/update-data.py` 的 `NAME_FIXES` 會修正已查證的建案名稱（双捷橙品、偉鉅中山双匯、寶亞南山公館）。


搜尋中和區已有公開成交紀錄的預售建案，輸入房屋坪數與每坪開價，系統依上方出價建議規則分析成交資料。

頁面下方也可自行建立「我的建案觀察列表」。每個建案顯示最新一筆成交單價與日期、近三年平均成交單價／總價／房屋坪數，以及便宜、合理、昂貴三個參考價。列表保存在目前瀏覽器的 Local Storage。

第三頁簽「AI 趨勢分析」可選建案，檢視近三年各年度成交單價中位數與官方捷運工程線索。年度變動僅在兩個年度各有至少 5 筆成交時顯示。捷運線索以同路名篩選，不表示實際距離、通車時程或未來漲幅。沒有 LLM 摘要時仍會顯示資料摘要；頁面不會直接呼叫 LLM，也不會暴露 API 金鑰。

此頁另有 13 項「未來增值潛力評估」檢查表。第 1 項嫌惡設施及地質安全不做系統預判、不顯示預設狀態、也完全排除在分數外；頁面會持續提醒使用者自行確認，並保留個人紀錄選項。第 2–13 項依使用者優先順序設定為 18、12、9、9、8、8、8、7、6、5、5、5 分，合計 100 分。每個建案的回答只儲存在目前瀏覽器；分數一律顯示目前已確認條件的加權結果，同時呈現已查核權重與可能範圍，避免將未知項目偽裝成確定結果。這只是主觀條件的加權清單，**不是房價漲幅、報酬率或已由 AI 驗證的預測**；捷運同路段線索不會自動判定為符合。

後續尚未啟用的項目與安全設定，見 [TODO.md](TODO.md)。

更新官方捷運線索（只讀取新北市捷運工程局公開路線頁；若驗證失敗會保留舊快照）：

```bash
python3 scripts/update-trends.py
```

如要針對某個建案產生 LLM 整理摘要，先在本機設定 `LLM_API_URL`（HTTPS、相容 chat completions 的端點）、`LLM_API_KEY`、`LLM_MODEL`，再執行 `python3 scripts/update-trends.py --project '建案名稱'`。摘要會寫入 `data/trend-ai.json`，發布前應人工查核引用的官方資料與 LLM 文字；勿將金鑰寫入專案。LLM 只負責整理已篩選的成交與政府線索，不推算未來報酬。

## 啟動

此版會讀取專案內的官方資料快照，需要透過本機網頁伺服器開啟：

```bash
python3 -m http.server 8000
```

前往 http://localhost:8000 查看生活實驗室；購屋作品入口為 http://localhost:8000/home-buying/ 。不需要安裝前端套件或設定 API Key。輸入的開價不會上傳到伺服器。

## 購屋資料更新與判讀

目前預售屋及中古屋／成屋快照由 `scripts/update-moi-data.py` 使用內政部實價登錄開放資料產生，分別存放於 `data/zhonghe-presale.json` 與 `data/zhonghe-resale.json`。網頁讀取快照，資料更新流程詳見前方「資料來源與自動更新」。舊的 `scripts/update-data.py` 保留作為新北市預售屋資料的備用流程。

```bash
python3 scripts/update-moi-data.py
node --test test/*.test.mjs
```

執行更新會下載官方資料並可能覆寫本機快照。更新後應檢查交易數量、最新成交日期及測試結果。預售屋與中古屋的現行判讀方法見上方「出價建議」及購屋頁的說明。觀察列表使用同一建案近三年成交的第 35、50、65 百分位作參考，資料不足時不判燈。房屋坪數與開價應排除車位。觀察列表的平均總價可能包含車位，平均房屋坪數則扣除車位，兩者不可直接相除當作每坪單價。官方資料可能延遲，成交參考價也無法保證議價結果。

## 位置與周邊設施快照

`data/zhonghe-geo.json` 以使用者同意後查詢的 OpenStreetMap Nominatim 與 Overpass API 產生，收錄建案位置及 **0 至 300 公尺**內的捷運／車站、超市／便利商店、學校、公園、醫院、商場與宗教場所。更新時才會將建案地址交給 Nominatim；網頁只讀取本機快照，不會自行傳送地址或即時爬取。

```bash
python3 scripts/update-geo-data.py
```

13 項評估會對可由 POI 直接查核的捷運、民生採買、公園、商場及醫療資源自動預填「符合」或「不符合」；採光、車位、學區品質、物業、街廓、建商、公設及地質／淹水等不應只靠 POI 判定，因此一律預填「待查」。所有自動結果都可由使用者調整。OpenStreetMap 資料依 [ODbL](https://www.openstreetmap.org/copyright) 提供，並可能有缺漏或更新延遲。

`data/trend-evidence.json` 是通用的官方建設證據格式，而非捷運特例。每筆規劃／施工中的站點或基地可用 `criteria` 標記它影響的 1–13 項（例如 `[2]` 為捷運／軌道交通、`[7]` 為公園綠地）。只有同時具備官方來源、`規劃中`／`施工中`狀態、對應項目與可供 300 公尺初篩的座標時，該項才會自動預填「符合」，並顯示「規劃／施工中」與來源說明。沒有這些資料的項目不會被假設為符合。現有設施仍可由 OpenStreetMap 快照判定；規劃資料不是通車保證，也不可取代官方出入口圖與現場確認。

## 驗證

```bash
node --test
```

測試涵蓋購屋、投資、微退休、投資調節、週期計算與專案點子本等功能。各功能的測試檔案位於 `test/`。
