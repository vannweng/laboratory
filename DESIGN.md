---
name: 生活實驗室
description: 個人生活練習作品的簡約目錄
colors:
  paper: "#f1f3ef"
  ink: "#253f34"
  muted: "#465c4c"
  rule: "#bfc5b8"
  strong-rule: "#6e8172"
  accent: "#a54b30"
  field: "#fbf8ee"
  badge: "#e8e5dc"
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

## Overview

**Creative North Star: "The Quiet Index"**

首頁像一本持續更新的生活索引：溫暖紙面、深綠文字與細緻分隔線，讓每個作品以一列清楚的資料被閱讀。介面以排版和間距建立層次，沒有照片或裝飾性插畫。

## Colors

亮色模式使用紙色背景與墨綠文字，陶土橘用於互動焦點與細小提示。

深色模式以「翻頁之後」為準。首頁、作品和筆記都在 site-header.css 前載入 assets/palette.css。背景用 --night-paper，卡片與輸入區用 --night-surface 或 --night-sheet，正文與次要文字用 --night-ink、--night-muted。一般分隔線用 --night-rule，頁首用 --night-divider，表單邊界用 --night-control。選取狀態可用米白底配暖黑字。保留圖表、警示和日曆的狀態色。瀏覽器 data-dark 與背景同步。

## Typography

標題使用 Noto Serif TC，正文使用 Noto Sans TC。標題有清楚而克制的尺寸階級，正文保持舒適的行高與對比。

## Layout

內容寬度上限為 920px，首頁由短介紹與單欄作品索引組成。桌面與手機皆保留單欄作品清單；手機只縮小邊距與字級，不改變閱讀順序。

## Elevation & Depth

維持扁平表面。層次由分隔線、背景色和懸停狀態表達，不使用常態陰影。

## Shapes

以直線與 1px 細線為主；狀態標籤可使用極小圓角。控制元件保留既有可辨識的圓角和焦點外框。

## Components

### Project rows

每一列依序呈現圖示、作品名稱、狀態、簡短說明、進入連結與筆記按鈕。整列懸停時只改變背景，保留乾淨的目錄感。

### Navigation

共用頁首以「翻頁之後」的兩列導覽為基準。第一列左側固定使用葉片與「生活實驗室」，點擊回首頁。右側是「作品」與亮暗切換。「作品」前往首頁的 `#works`，切換按鈕使用全站共用的主題設定。第一列下方保留細分隔線。

作品頁第二列左側是「← 回所有作品」，同樣連到首頁的 `#works`。右側的「專案筆記」開啟同一作品的 `notes.html`，與首頁作品列的筆記圖示目的地一致。筆記頁第二列保留返回連結，並由筆記標題區提供返回作品的入口。首頁只顯示第一列。作品內的搜尋、播放、安裝或試算操作放在各頁內容區。手機保留左右排列與至少 44px 的導覽點擊高度。

新增作品時，將作品頁和筆記頁加入 [scripts/site-header.mjs](scripts/site-header.mjs)，在 HTML 加上 `site-header:start`、`site-header:end` 註解及 [共用樣式](assets/site-header.css) 和 [主題程式](assets/theme.js)，再執行 `node scripts/site-header.mjs` 產生靜態頁首。交付前用 `node scripts/site-header.mjs --check` 核對，並檢查首頁、作品與筆記的連結。

## Do's and Don'ts

- Do：以留白、細線和字級建立層次。
- Do：在亮暗模式中維持足夠的文字與邊界對比。
- Don't：在首頁使用照片、插畫或大面積色塊。
- Don't：把作品清單重新包裝成卡片格狀版面。
