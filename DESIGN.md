---
name: 生活實驗室
description: 個人生活練習作品的簡約目錄
colors:
  paper: "#ECEAE5"
  ink: "#22201D"
  muted: "#68635C"
  rule: "#CBC6BC"
  strong-rule: "#A39D91"
  accent: "#8B2F2A"
  field: "#F7F6F2"
  badge: "#E2DFD8"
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

<!-- impeccable:design-map -->
Name: 生活實驗室
Colors: paper #ECEAE5, ink #22201D, muted #68635C, rule #CBC6BC, strong-rule #A39D91, accent #8B2F2A, field #F7F6F2, badge #E2DFD8
Fonts: Noto Serif TC (display); Noto Sans TC (body)
Spacing: compact 12px, section 48px
Radius: compact 2px, icon 3px, pill 30px
North Star: "The Quiet Index"
Components (2): Project rows, Navigation
Full: .impeccable/design-full.md (read a section when you need its detail)

## 適用範圍

本文件及 `.impeccable/design-full.md` 定義首頁視覺與作品目錄，並以「翻頁之後」的米白、深灰咖與橘紅色作為全站共用配色方向。暗色使用深灰咖背景、米白文字與橘紅色重點。全站共用表單、控制元件與驗收規格見 `DESIGN_SYSTEM.md`。各子專案可保有專屬版面與風格，參考檔案與現況見 `ARCHITECTURE.md`。

## 亮暗色票

| 用途 | 亮色 | 暗色 |
| --- | --- | --- |
| 背景 | `#ECEAE5` | `#1C1A17` |
| 主要文字 | `#22201D` | `#ECE6DA` |
| 次要文字 | `#68635C` | `#B8B0A5` |
| 分隔線 | `#CBC6BC` | `#3B3731` |
| 強調色 | `#8B2F2A` | `#D9776A` |
| 輸入與內層表面 | `#F7F6F2` | `#27241F` |

各作品可保留資料、圖表與狀態所需的語意色。配色與焦點必須保持足夠對比。色票以「翻頁之後」為基礎，次要文字依共用頁面閱讀需求調整。

## Components

- **Project rows（作品列）**：依序呈現圖示、名稱、狀態、簡介、作品連結與筆記或規劃入口。各作品入口的現況見 `ARCHITECTURE.md`。滑鼠移入時只變更背景。
- **Navigation（導覽）**：頂端使用細分隔線。主題切換按鈕保有足夠尺寸與清楚的鍵盤焦點。

詳見[完整元件規則](.impeccable/design-full.md#components)。
