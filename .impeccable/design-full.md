---
name: 生活實驗室
description: 個人生活練習作品的簡約目錄
colors:
  paper: "#eceae5"
  ink: "#22201d"
  muted: "#625e56"
  rule: "#cbc6bc"
  strong-rule: "#a39d91"
  accent: "#8b2f2a"
  field: "#f7f6f2"
  badge: "#e2dfd8"
typography:
  display:
    fontFamily: "Noto Serif TC, Songti TC, PMingLiU, serif"
    fontWeight: 600
  body:
    fontFamily: "Noto Sans TC, system-ui, sans-serif"
rounded:
  compact: "2px"
  icon: "3px"
  pill: "30px"
spacing:
  compact: "12px"
  section: "48px"
---

# Design System: 生活實驗室

本詳稿與根目錄 `DESIGN.md` 的內容同步。

## 適用範圍

本文件定義首頁及全站共用視覺方向。作品專屬規範見各子專案 `DESIGN.md`，共用表單與驗收見 `DESIGN_SYSTEM.md`，閱讀順序與權重見 `AGENTS.md`。

## Overview

**Creative North Star: "The Quiet Index"**

首頁像一本持續更新的生活索引：溫暖紙面、暖黑文字與細緻分隔線，讓每個作品以一列清楚的資料被閱讀。介面以排版和間距建立層次，沒有照片或裝飾性插畫。

## Colors

全站沿用「翻頁之後」的配色。新作品與專案筆記在 `site-header.css` 前載入 `assets/palette.css`，以共用變數設定頁面與元件。

亮色模式用 `--day-paper` 作紙底，`--day-sheet` 作卡片與輸入區，`--day-surface` 作次要底色。正文用 `--day-ink`，導覽、說明和小字用較深的 `--day-muted`。分隔線、頁首線、表單邊界分別用 `--day-rule`、`--day-divider`、`--day-control`。酒紅色 `--day-accent` 用於焦點與提示。選取狀態可用暖黑底配紙白字。瀏覽器 `data-light` 與紙底同步。

發布時更新有修改的 CSS 網址版本，並同步 PWA 的預快取清單、快取版本與下載包。以一般網址重整首頁，切換兩種模式核對實際背景與文字色。

深色模式背景用 --night-paper，卡片與輸入區用 --night-surface 或 --night-sheet，正文與次要文字用 --night-ink、--night-muted。一般分隔線用 --night-rule，頁首用 --night-divider，表單邊界用 --night-control。選取狀態可用米白底配暖黑字。保留圖表、警示和日曆的狀態色。瀏覽器 data-dark 與背景同步。

## Typography

新作品優先採用緊湊開場模板，以唯一的 `h1.lab-work-title` 顯示作品名稱，說明收在標題右側可操作的「i」之中。共用實作在 [頁首樣式](../assets/site-header.css)，範例見投資發大財或一天一英文作品頁。

| 項目 | 規則 |
| --- | --- |
| 主標題 | Noto Serif TC，字重 600，25.6～32px 隨螢幕縮放，行高 1.3，字距 0.02em，為原共用 32～40px 的 80%。 |
| 開場位置 | 主內容在作品導覽下方桌面留白 7.5px、手機 5px。開場區桌面上下留白 6px／14px，640px 以下 5px／12px，沿用一天一英文的間距。 |
| 作品說明 | 標題右側顯示小「i」，點擊或使用鍵盤展開說明。圖示操作範圍 44 × 44px，說明保持亮暗模式對比、可閱讀且不超出畫面。 |
| 其他資訊 | 統計、狀態及操作可依作品需要保留於開場區，避免擠壓標題和說明入口。 |

模板採用 `main.lab-work-main`、`lab-work-intro lab-work-intro--compact`、`lab-work-title-row`、`lab-work-title` 與原生 `details.lab-work-info`。`summary` 使用有意義的無障礙名稱，`lab-work-info__text` 放置實際說明，不以圖示取代必要文字。新增作品時載入色票與共用頁首樣式，並檢查手機、桌面、亮暗模式與鍵盤操作。


```html
<main class="lab-work-main">
  <header class="lab-work-intro lab-work-intro--compact">
    <div class="lab-work-title-row">
      <h1 class="lab-work-title">作品名稱</h1>
      <details class="lab-work-info">
        <summary aria-label="查看作品說明"><span aria-hidden="true">i</span></summary>
        <p class="lab-work-info__text">作品用途說明。</p>
      </details>
    </div>
  </header>
  <!-- 作品內容 -->
</main>
```

此模板目前用於投資發大財、一天一英文、自由生活計畫、投資調節室、靈感追蹤站及好運小日子。購屋紅綠燈與翻頁之後維持各自現有開場，後續調整時再核對作品需要。

## Layout

內容寬度上限為 920px，首頁由短介紹與單欄作品索引組成。桌面與手機皆保留單欄作品清單；手機只縮小邊距與字級，不改變閱讀順序。

## Elevation & Depth

維持扁平表面。層次由分隔線、背景色和懸停狀態表達，不使用常態陰影。

## Shapes

以直線與 1px 細線為主；狀態標籤可使用極小圓角。控制元件保留既有可辨識的圓角和焦點外框。

## Components

### Project rows

每一列依序呈現圖示、作品名稱、狀態、簡短說明、進入連結、書籤及筆記按鈕。書籤在筆記按鈕上方，空心表示未收藏，實心表示已收藏。已收藏作品排在清單最上方，收藏和未收藏兩組都依作品原順序排列。書籤儲存在目前使用的瀏覽器。整列懸停時只改變背景，保留乾淨的目錄感。作品圖示使用共用 SVG 圖庫，統一採用 24 × 24 的繪圖範圍、1.5px 圓端線條與主題重點色。

### Navigation

共用頁首以「翻頁之後」的兩列導覽為基準。第一列左側固定使用葉片與「生活實驗室」，點擊回首頁。右側使用全站共用的亮暗切換。首頁才在亮暗切換左邊顯示「作品」，連到 `#works`。作品頁與筆記頁以第二列的「← 回所有作品」前往作品清單。第一列下方保留細分隔線。

作品頁第二列左側是「← 回所有作品」，同樣連到首頁的 `#works`。右側的「專案筆記」開啟同一作品的 `notes.html`，與首頁作品列的筆記圖示目的地一致。筆記頁第二列保留返回連結，並由筆記標題區提供返回作品的入口。首頁只顯示第一列。作品內的搜尋、播放、安裝或試算操作放在各頁內容區。手機保留左右排列與至少 44px 的導覽點擊高度。

新增作品時，將作品頁和筆記頁加入 [scripts/site-header.mjs](../scripts/site-header.mjs)，在 HTML 加上 `site-header:start`、`site-header:end` 註解及 [共用樣式](../assets/site-header.css) 和 [主題程式](../assets/theme.js)，再執行 `node scripts/site-header.mjs` 產生靜態頁首。交付前用 `node scripts/site-header.mjs --check` 核對，並檢查首頁、作品與筆記的連結。

## Do's and Don'ts

- Do：以留白、細線和字級建立層次。
- Do：在亮暗模式中維持足夠的文字與邊界對比。
- Don't：在首頁使用照片、插畫或大面積色塊。
- Don't：把作品清單重新包裝成卡片格狀版面。
