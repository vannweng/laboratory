# 一天一英文｜專案設計

## 規範與閱讀順序

先依 [全站工作指引](../AGENTS.md) 閱讀 [架構索引](../ARCHITECTURE.md)、本文件及下列實作。首頁配色方向見 [首頁設計](../DESIGN.md)，共用表單、操作與驗收見 [全站設計規範](../DESIGN_SYSTEM.md)。本文件補充此作品的專屬設計，不取代全站規範。下列現況取自目前本機檔案，需求變動時須與實作一併核對。

## 作品定位與範圍

一天一英文提供影片選段、逐句聆聽、每日複習和字根練習。`index.html` 轉往 `listening/`，`notes.html` 是獨立點子本。練習資料與進度保存在目前瀏覽器。

## 介面與互動

- 作品開場沿用 [共用緊湊模板](../DESIGN.md#typography)，標題旁的「i」可展開作品說明，並保留鍵盤操作與亮暗模式對比。

- 練習工具分為今日複習、每日字根和影片選段，支援內容選取、複習進度與瀏覽器內紀錄。
- 使用共用頁首與亮暗色系。保留明確的導覽、播放及練習狀態，手機與桌面均能操作。
- 專案筆記供記錄方向與靈感，使用共用點子本，與學習進度分開。
- 每日字根的單字與發音圖示開啟相同的劍橋字典頁面，使用者可在字典播放發音。
- 這是可安裝的網頁應用，修改資源網址時同步檢查 Service Worker 快取、離線回退與下載包。

## 參考檔案

- [入口](index.html)、[練習頁](listening/index.html)、[影片練習](listening/video.html)、[每日字根](listening/roots.html)、[專案筆記](notes.html)。
- `listening/styles.css`、`listening/app.js`、`listening/today.mjs`、`listening/roots.mjs`、`listening/sw.js` 和 `listening/manifest.webmanifest`。
- 共用頁首 `assets/site-header.css`，點子本使用 `assets/planner.mjs`。`test/today.mjs` 測試每日練習邏輯。

## 驗證重點

檢查今日複習、字根、影片選段、進度儲存、筆記、亮暗模式、手機桌面與鍵盤操作。修改網頁應用資源時核對快取及離線行為，保留既有瀏覽器資料。
