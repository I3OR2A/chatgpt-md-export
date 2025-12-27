# ChatGPT to Markdown Chrome Extension  
> A learning-driven Chrome Extension built to improve the way I study with ChatGPT.

---

## ✨ 專案簡介

這是一個 Chrome Extension，用來 **將目前畫面中「正在看的 ChatGPT 回答」匯出成 Markdown**，並下載成 `.md` 檔案，方便直接存成學習筆記（Notion / Obsidian / README）。

這個專案並不是為了做成一個功能齊全的工具，而是誕生於一個很實際的學習情境：

> 我在用 ChatGPT 學習 Chrome Extension 開發，  
> 同時想把學習過程中的重點記錄下來，  
> 但每次用滑鼠圈選複製內容，都很容易誤選、漏選，打斷學習節奏。

於是，我決定 **用「做工具」的方式，來優化自己的學習流程**。

---

## 🎯 專案目標

這個 Extension 專注解決一件事：

> **把使用者「目前畫面上正在看的 ChatGPT 回答」存成乾淨的 Markdown。**

設計目標包含：

- 不需要手動圈選文字
- 不匯出整段對話，只取「目前畫面中最後一個可見的 assistant 回答」
- 匯出內容可直接作為學習筆記使用
- 程式碼結構清楚，適合作為 Chrome Extension 學習範例

---

## 🧠 核心設計理念

### 1. DOM 存在 ≠ 使用者看到

ChatGPT 頁面會把整個對話歷史留在 DOM 中，但使用者實際看到的只有一部分。

因此本專案 **只處理 viewport（畫面可見區域）內的內容**，避免把不相關的歷史對話一起匯出。

---

### 2. Selector 是設計選擇，不是技術細節

本專案 **刻意不依賴 CSS class（尤其是 Tailwind utility class）** 作為 selector。

改用：

- 語意結構（`<main>`）
- `data-message-author-role` 等語意屬性

目標是讓 selector **在 UI 改版時仍有較高存活率**。

---

### 3. 「最後一個可見 assistant」是一個產品決策

在實際學習情境中，我通常會：

- 滾動到某一段 ChatGPT 解釋
- 想把「這一段」存下來當筆記

因此預設行為是：

> **只匯出目前畫面中，最後一個可見的 assistant 回答**

這不是 selector 技巧，而是基於使用行為的設計選擇。

---

## 🏗 專案架構

```text
.
├── manifest.json
├── popup.html
├── popup.js
├── content.js
└── README.md