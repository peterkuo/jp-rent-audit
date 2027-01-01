# jp-rent-audit 專案交接

## 目標與使用情境

- **產品名稱**：賃貸初期費用監査機 / Japan Rent Audit（slug：`jp-rent-audit`）
- **版本狀態**：`v002 · Beta`（`version.js` 為 `'v002'`，頁首版號旁顯示低調 `· Beta by TaiOne` 純文字）。
- **核心功能**：專為日本租屋初期費用估算單（初期費用見積書）設計之純本機單頁稽核器，依宅地建物取引業法第46条、民法第622条の2及國交省原状回復ガイドライン自動標示法定項目／可交渉項目／不要付帯費用（消毒費、24hサポート、事務手数料等），並一鍵生成得體的日文商務敬語交涉信（`丁寧・相談`／`法規根拠を明記` 雙語調切換）。
- **分享歸類（R053）**：因隱私原則僅分享乾淨工具網址、不帶入私人報價參數，依 R053 於 `v002` 將 `#shareBtn` 移至「？」說明頁頂端，主操作區保留唯一實心強調色 CTA「複製日文交涉信」。

## 地區限定分類與語系規範

- **類別**：`languages.md` 定義之 **(A) 硬法規／硬格式地區限定 App**。
- **地區代碼（ISO 3166-1 alpha-2）**：`JP`，公開清單 `webApps` 收錄時須加註 `data-region="JP"` 與低調 `Beta` 標籤。
- **介面語系豁免**：產品內文 UI 完整提供目標國母語 **日文 (`ja`)** ＋ **英文 (`en`)**，其他未支援語系安全回退至 `en`。
- **公開清單名稱**：`tools/directory-names.json` 已填齊全部 18 語系簡短名稱並標明適用日本（Japan），通過 `validateDirectoryNames`。

## 檔案分工、資料保存、版本與快取機制

- `index.html`、`style.css`、`app.js`、`locales.js`、`version.js`：核心介面、稽核引擎、`ja`/`en` 字典與本機儲存（`jp-rent-audit.state.v1`、`jp-rent-audit.language`，皆以 `try/catch` 包裝）。
- `site.js`、`download.js`、`versions.js`、`sw.js`、`manifest.webmanifest`：SW 雙軌快取隔離（瀏覽器自動查版 vs 主畫面手動更新）、離線下載（`Ctrl+S` / `⌘S`）、歷史版本按需讀取、以及正式站 GoatCounter 瀏覽計數（`/jp-rent-audit/`）。
- `tools/icons.mjs`：原創幾何收據＋勾選圖示（`icons/app-180.png`、`192.png`、`512.png`）。
- `tools/offline.mjs` / `offline.html`：零外部 CDN 單檔離線版（已驗證與來源同步）。

## 單檔離線版產生與驗收、授權和素材來源

- 授權：`LICENSE`（© 2026 TaiOne · MIT License）與 `docs/RIGHTS.md`；純原創程式與幾何 PNG 圖示，零第三方 CDN。
- 免責與依據：主頁結果區與「？」說明頁常駐「僅供本機參考，非正式法律／稅務意見」與根拠法令清單（宅建業法第46条・国交省告示、国交省原状回復ガイドライン、民法第622条の2）。
- 離線白名單：`tools/history.mjs` 與 `tools/verify.mjs` 僅放行 `#otherApps` (`https://peterkuo.github.io/webApps/`) 與 `#feedback` (`https://peterkuo.github.io/webApps/feedback/?...`)。

## 本次施工前查核與自動化驗收結果（2026-12-25）

- 規範查核：已完整讀取 `C:\projects\webApp\AGENTS.md`、`webapp-kit/AGENTS.md`、`languages.md`、`publishing.md`、`docs/TASTE.md`，並以 `.webapp-kit` 記錄基準。
- `node tools/prepare-preview.mjs`：PASS（輸出 `Preview v001`，同步重建 `offline.html`）。
- `node --test tools/verify.mjs`：PASS（20/20 測試全過，涵蓋 `ja`/`en` 回退、18 語公開清單名稱、SW 雙軌更新、GoatCounter 隱私隔離、離線單檔一致性、無孤兒按鈕與稽核／信件生成邏輯）。
- `node ..\webapp-kit\tools\stability-lint.mjs jp-rent-audit --strict`：PASS（0 error, 0 warn）。
- `node ..\webapp-kit\tools\stability-smoke.mjs jp-rent-audit`：PASS（5/5 gates：clean-load、corrupt-storage、desktop/mobile viewports 0 overflow、offline-mode、rapid-clicks）。
- 實機待測：iOS Safari / Android Chrome 實機加入主畫面顯示與長按選字手感待後續實機確認；Beta 轉正前須另通過 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 儲存庫、冷卻狀態與一鍵補推指令

- **預計目的地**：`https://github.com/peterkuo/jp-rent-audit`（Public、`main` 根目錄啟用 GitHub Pages、`https://peterkuo.github.io/jp-rent-audit/`）。
- **目前狀態**：已完成乾淨本機 `main` 提交；因 `gh-throttle.mjs` 顯示跨專案 `createRepository` 處於 GitHub 次級速率限制冷卻中（`cooldownUntil: 2026-12-25T14:09:07.732Z` / 台北時間 22:09，原因：`secondary rate limit on iching-coins`），依規範保留乾淨本機 commit，未重試建倉。

### 冷卻結束後一鍵建倉、啟用 Pages 與投遞公開清單指令

```powershell
cd C:\projects\webApp\jp-rent-audit
node ..\webapp-kit\tools\gh-throttle.mjs acquire --wait 120 --owner jp-rent-audit-dev
if ($LASTEXITCODE -eq 0) {
  gh repo create peterkuo/jp-rent-audit --public --source=. --remote=origin --push --description "Japan rental move-in quote auditor (flag statutory vs junk fees) and polite Japanese negotiation email generator."
  gh repo edit peterkuo/jp-rent-audit --homepage "https://peterkuo.github.io/jp-rent-audit/"
  gh api -X POST repos/peterkuo/jp-rent-audit/pages -f build_type=legacy -f "source[branch]=main" -f "source[path]=/"
  node ..\webapp-kit\tools\publish-app.mjs jp-rent-audit --publish --queue
}
```

> **注意**：`webApps` 首次收錄本專案時，請確認該列 `<a class="entry ...">` 加上 `data-region="JP"` 與低調 `Beta` 標籤。

## 本機預覽、測試及清單狀態

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

- Local 共用測試清單（`webApps.html`）：已登記 `jp-rent-audit`。
- GitHub 公開目錄（`webApps`）：待上方一鍵補推完成後由 `publish-app.mjs --publish --queue` 排入批次消化佇列。

## 補推與公開上架紀錄（2026-12-26）
- **GitHub 儲存庫**：[peterkuo/jp-rent-audit](https://github.com/peterkuo/jp-rent-audit)（public，`main`）
- **正式網址 / Pages**：[https://peterkuo.github.io/jp-rent-audit/](https://peterkuo.github.io/jp-rent-audit/)（`main` / `/` 已啟用）
- **交付版本**：`v001`（程式提交 `bd0d8b765abf0ed7fbac4d2fc703442761b3604d`，純交接紀錄不升版）
- **公開目錄佇列**：已投遞進 `webapp-kit` `directory-queue`，待全批補推完成後合批同步至 `webApps`。

## 審查修繕紀錄（2026-12-26 · `v002`）

依 [REVIEW.md](REVIEW.md)（原評分 76）完成 Top 3 高槓桿升級與關鍵 Bug 修繕：
- **演算法與資料保護修復**：
  - 修正勾選 `savings === 0` 項目（如前家賃、正常押金、合規清潔費）時誤將整筆金額計入 `#savingsOut` 的 Bug。
  - `cleaning <= ¥50,000` 改標 `ok`；`rent === 0` 時有金額的 `brokerage` 改提示先輸入月租而非誤亮 `ok`；輸入超額仲介費或換鎖費自動勾選進信件。
  - `#sampleBtn` 改為寫入 `undoSnapshot` 並顯示 `#undoBar`（R099 防誤觸），`#clearBtn` 改為危險描邊樣式與其區隔。
  - `copyTextSafe()` 檢查回傳值才顯示成功 Toast，失敗則顯示手動複製提示；移除 `#emailPreview` 的 `readonly` 讓用戶可微調內容。
- **單一強調色、語調差異與 Top Layer Toast**：
  - `.neg-toggle[aria-pressed="true"]` 降階為淺綠細框＋打勾，全頁由 `#copyEmailBtn`（與手機吸底主鍵）獨佔實心深苔綠主強調色；依 R053 將純網址 `#shareBtn` 移至 `？` 說明頁頂端。
  - 補齊 `disinfection`、`support24`、`fire_insurance`、`reikin`、`guarantor` 在 `Cite Act` 模式下的法規／ガイドライン依據句型。
  - `#toast` 升級為 `popover="manual"` Top Layer Toast（R098）。
- **行動版與桌機手感優化**：
  - 手機 `<860px` 新增吸底即時省額＋複製／跳轉條（`.mobile-bar`，全按鈕 ≥44px）；桌機 `.result-col` 加上視窗高度內捲動並縮減 `#emailPreview` 預設高度避免裁切主鈕。
  - `quoteList` 中 `¥0` 項目改為單行緊湊列（點擊展開輸入），金額輸入框支援 `onfocus` 全選與即時去前導零。
- **驗證結果**：
  - `node tools/prepare-preview.mjs`：PASS（升版 `v002` 並重建 `offline.html`）。
  - `node --test tools/verify.mjs`：PASS（20/20，含新增回歸斷言）。
  - `node ..\webapp-kit\tools\stability-lint.mjs jp-rent-audit --strict`：PASS（0 error, 0 warn）。
  - `node ..\webapp-kit\tools\stability-smoke.mjs jp-rent-audit`：PASS（5/5 gates）。

- 2026-12-27 (v003): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

- T3 phase9 v005，本機靜態修正 css-grid-unbounded-single-col、css-top-gap-double-safe-area、header-language-select、moreapps-id-nonstandard、missing-data-region。網頁與離線測試見 phase9/T3/jp-rent-audit.json。LAW_META 與複核提示待查證，未找到原有 reviewDue，未推定日期或更動公式。未提交或發布，待獨立複驗。

## A 軌 `calculator-kit` 同位取代紀錄（2027-01-01 · `v005`）

- **基準與鎖定**：承接 `origin/main` `954d290` (`v004`) 與本機 `HEAD 6ce5acf`（R0 `LAW-SPEC.md` 雙核通過）＋ T3 phase9 `v005` 未提交修繕，全數保留未覆蓋；詳見 [PARITY-MATRIX.md](PARITY-MATRIX.md)。
- **核心升級（單一引擎，零功能閹割）**：
  - 依 `docs/LAW-SPEC.md`（不從舊引擎反推）撰寫 `tools/calculator-kit/descriptor.json` 與 `tools/oracles/index.json`（12 組獨立 Oracle + R230 probes）。
  - 編譯產出 `calc-kit.js`、`calc-descriptor.js`、`calc.js`（含標準 `LAW_META`：`region: "JP"`, `taxYear: 2026`, `effectiveFrom: "2019-10-01"`, `reviewDue: "2027-01-01"`, `timeZone: "Asia/Tokyo"`）、`tools/calculator-kit/calculator-kit.lock.json`、`tools/batch-profile.json`、`tools/batch-probes.mjs`。
  - 補上 UI 可選「1ヶ月分＋税の事前承諾あり（上限 1.1×）」勾選框 `#priorConsentCheck`（預設未勾，100% 相容原行為並完整對齊 `LAW-SPEC.md`）。
  - `JP-RENT-AUDIT-P0-001` 全面擴展至 `mgmtInput` 與所有明細／自訂金額欄，統一經 `CalculatorKit.parseStrictInputNumber`（支援全形數字與全形逗號），非法輸入（負數、小數、錯誤千分位、超限）攔截並撤回衍生輸出。
  - 新增 `#lawReviewBanner` 低調黃條（僅於 `Asia/Tokyo` 嚴格跨過 `2027-01-01` 後顯示，不順延 `reviewDue`、不阻斷試算）。
  - 狀態儲存改用 `CalculatorKit.createRevisionSafeStorage`：保留既有 `jp-rent-audit.state.v1` 無損遷移至 `jp-rent-audit.state.v2` 並同步鏡像回 `v1` 支援安全回退。
  - `sw.js`、`index.html`、`offline.html` 納入 `calc-kit.js` / `calc-descriptor.js` / `calc.js`；依重拍截圖微調 `.mobile-bar` 實色底、`.tone-btn` `44px` 熱區與 `.metric` 垂直基線齊平。
- **驗證全綠**：
  - `check-law-spec.mjs jp-rent-audit --require-r0-verified`：PASS（`R0-VERIFIED`，2 來源、5 手算、2 筆雙核紀錄）。
  - 三方對拍（舊引擎 × 新引擎 × 獨立 Oracle）：**1,212 / 1,212 matched**（0 regression / 0 unresolved / 0 invariant failure，2,424 次不變式核對、12/12 Oracle 含事前承諾、25 組非法輸入拒收、100 組變形測試、雙向回退演練 `ok` 與 `rollback-blocked-lossy` 均通過）。
  - `node tools/prepare-preview.mjs`：`Preview v005`（同步重建 `offline.html`）。
  - `node --test tools/verify.mjs`：**22/22 PASS**。
  - `node tools/verify-calc-app.mjs jp-rent-audit --require-law-spec --smoke`：`ok: true`（`oracleCount: 12`、`r230Checks: 10`、`stability-lint --strict`: **0 error / 0 warn**、`stability-smoke`: **8/8 gates**；手機 `#mobileBar` 有 2 項預期內 `SCROLL_UNDER_DOCK` warn）。
  - CDP 雙端截圖自評（評審團 2.1）：**92 / 100**（0 P0 / 0 P1；桌機 `1280×800` `#copyEmailBtn` 落在首屏 `748–796px`、手機 `390×844` `<header>` 44px、`smallControls: []`、`overflow: false`、`offline.html` 正常載入）。
- **發布狀態**：`v005` 已完成驗收，準備提交推送 `origin/main` 並投遞 `directory-queue`。
