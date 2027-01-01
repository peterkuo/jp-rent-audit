# jp-rent-audit 同位取代 Parity Matrix（v004/v005 → calculator-kit v1.2）

> 基準比對：① `origin/main` `954d290` (`v004`) ｜ ② 本機工作樹 `HEAD 6ce5acf` + T3 phase9 `v005` 未提交修繕 ｜ ③ `calculator-kit` 候選版 (`v005`)

| # | 既有功能／真人定案／合規項 | 狀態標記 | 驗證與承接說明 |
| --- | --- | --- | --- |
| 1 | 身分延續（Repo / Pages / `scope: "./"` / `start_url: "./"` / `jp-rent-audit` slug） | `preserved` | 不改 `manifest.webmanifest` 與 Pages 路徑；`version.js` 維持 `v005` 接續 `origin/main` `v004` |
| 2 | Class (A) `JP` 地區限定與 `ja`/`en` 雙語豁免（其餘回退 `en`） | `preserved` | 保留 `index.html` `data-region="JP"`（含 T3 `v005`）、`locales.js` 雙語字典與 18 語 `tools/directory-names.json` |
| 3 | T3 phase9 `v005` 靜態修繕（`grid-template-columns`、`#language` 收進 `<dialog>`、`#moreApps`、`--top-gap: 12px`、手機 44px 熱區） | `preserved` | 全數保留未覆蓋，納入本次 `v005` 完整驗收與提交 |
| 4 | 宅建業法第46条仲介手数料上限（原則 `0.55×` 家賃、事前承諾上限 `1.10×` 家賃、管理費除外） | `improved` | 遷入 `tools/calculator-kit/descriptor.json` 精確 BigInt `HALF_UP` DAG；補上 UI 可選「事前承諾あり（上限 1.1×）」勾選框（預設未勾，100% 相容原行為並完整對齊 `docs/LAW-SPEC.md`） |
| 5 | 偷含管理費 `(家賃+管理費)×0.55 / ×1.10`（`±¥100`）自動偵測 | `preserved` | 改由 `descriptor.json` `nearMgmtHalf` / `nearMgmtFull` 節點精確計算 |
| 6 | 11 項標準明細分類與節省金額（`brokerage`、`disinfection`、`support24`、`admin`、`key_exchange`、`fire_insurance`、`reikin`、`shikikin`、`guarantor`、`cleaning`、`advance_rent`） | `preserved` | 全數由 `calculator-kit` DAG 計算並經 ≥1,000 組三方對拍驗證 |
| 7 | 自訂明細項目（最多 20 筆、`junk`/`negotiable`/`contract`）與刪除 | `preserved` | 維持原狀態結構與畫面操作，結合引擎輸出計算總額與交涉信 |
| 8 | 商務敬語日文交涉信生成（`Polite` / `Cite Act` 雙語調、可手動編輯、物件名僅本機、複製失敗警示） | `preserved` | 原封保留全部 `buildJapaneseEmail` 邏輯，支援 `priorConsentForFullMonth` 句型同步反映 |
| 9 | 月租為 `¥0` 時有金額仲介費不得誤標 `ok` | `preserved` | `descriptor.json` 保留 `rent === 0 && brokerage > 0` → `negotiable`、`savings: 0` |
| 10 | 嚴格數值解析（`JP-RENT-AUDIT-P0-001`）：拒絕負數、小數、錯誤千分位，支援全形數字與全形逗號 | `corrected` | 原本僅 `rentInput` 使用嚴格 `parseRent`，`mgmtInput`/明細欄仍以 `parseYen` 靜默刪負號與小數點；現全面改經 `CalculatorKit.parseStrictInputNumber`（先正規化全形數字/逗號），非法輸入攔截並撤回衍生輸出 |
| 11 | `LAW_META` 與跨過 `reviewDue` (`2027-01-01`, `Asia/Tokyo`) 低調黃條提示 | `improved` | 由 `compile-calc.mjs` 產出標準 `calc.js` `LAW_META`，UI 依 `checkLawReviewDue` 顯示不阻斷試算之黃條提示（消除 `stability-lint` 2 項警告） |
| 12 | `jp-rent-audit.state.v1` 無損遷移與回退演練 | `improved` | 以 `CalculatorKit.createRevisionSafeStorage` 唯讀讀取既有 `jp-rent-audit.state.v1` 遷移至 `jp-rent-audit.state.v2`，並於每次儲存無損鏡像回 `v1`（保留所有欄位、自訂項目與偏好，支援雙向回退演練） |
| 13 | 零上傳隱私、R053 `#shareBtn` 在「？」頂端、R110 `#moreApps` 在「？」底部、GoatCounter 固定路徑 | `preserved` | `privacy.share: "none"`、`shareFields: []`；外連白名單維持精確兩條靜態連結 |
| 14 | 東京 1K 預設範例、`#sampleBtn` + `#clearBtn` 8 秒 `#undoBar`、精簡 `¥0` 單行展開、R098 Popover Toast | `preserved` | 原樣承接並維持無印紙感視覺與單一實心強調色 `#copyEmailBtn` |
| 15 | 手機版 `#mobileBar` 吸底條捲動遮擋輸入欄與按鈕（`SCROLL_UNDER_DOCK` warn） | `improved` | 手機 `<860px` 補齊底部留白與 `scroll-padding-bottom` 消除 `stability-smoke` 遮擋警告 |
| 16 | 離線單檔 `offline.html`、SW 雙軌快取隔離、`history/v002.html` 舊封存隔離 | `preserved` | `sw.js` 與 `index.html` 納入 `calc-kit.js` / `calc-descriptor.js` / `calc.js`，重建 `offline.html` 並通過 `fixedHTML` 與離線煙霧測試 |
