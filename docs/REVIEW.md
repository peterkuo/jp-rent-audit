# 產品評審團審查意見：`jp-rent-audit`

> 修繕進度：已於 v002 完成 Top 3 與關鍵 Bug 修繕
> 審閱日期：2026-12-26｜審閱模式：多觀點產品評審團（唯讀審閱，未修改任何程式碼）
> 綜合評分：**76 / 100**（🟡 75-89 堪用待打磨）｜美學 81 · 介面合理性 70 · 極簡 70 · 傳播 69 · 護城河 85
> 一句總評：骨子裡藏著內行才懂的日本租屋法規算盤，表面卻把 11 格報價表全攤開、6 顆實心綠鈕齊發，讓用戶在手機滑到拇指痠才看見真正要複製的敬語信。

---

## 1. 一句總評與五維短評

> **一句總評**：骨子裡藏著內行才懂的日本租屋法規算盤，表面卻把 11 格報價表全攤開、6 顆實心綠鈕齊發，讓用戶在手機滑到拇指痠才看見真正要複製的敬語信。

| 評審維度 | 分數 | 一句短評 |
| --- | :---: | --- |
| 🎨 美學與視覺氣質 | **81** | 無印紙感配色、零 emoji 與等寬數字體質優異，但預設 6 顆實心深綠 `.neg-toggle` 與四色徽章牆把「單一強調色」原則打碎。 |
| 🖐️ 介面合理性與操作手感 | **70** | 存在「`Sample` 鍵無 Undo 覆寫心血」、「`savings === 0` 項目勾選後照全額扣減總價」與「手機端須滑過 11 張卡才見總額」三大硬傷。 |
| ✂️ 80/20 極簡克制 (KISS) | **70** | 一開門就把 11 項明細卡片完整展開（連 ¥0 空項目也佔一整格加說明），首屏資訊密度過高、未區分常用與零值項目。 |
| 🚀 病毒傳播與分享設計 | **69** | 主操作區把 `Share` 與 `Copy Japanese Email` 並排，卻因嚴格隱私只分享乾淨首頁網址，既搶焦點又無法分享去識別化「抓包戰果」。 |
| 🎯 差異化護城河 | **85** | 針對宅建業法第 46 條「管理費不計入仲介費基數」的自動抓包與日文商務敬語生成器極度精準，非通用 AI 隨便問答能取代。 |

**綜合評分：76 / 100（🟡 75-89 堪用待打磨）**

---

## 2. 七問直擊

### 賣點是什麼？
- **一句話定位**：給外國租客與日本社會新鮮人的「離線版初期費用見積書抓包器＋商務敬語交涉信生成器」。
- **核心受益情境**：拿到不動產仲介寄來的 `初期費用見積書`（PDF 或紙本）當下，對照項目填入金額，30 秒內抓出違法超收的仲介費（特別是偷把管理費灌進去的 `1.1 × (家賃+管理費)`）與消毒費、24h 安心支援等任意付帯費用，並直接複製不失禮的日文敬語信寄回談判。
- **護城河是否清晰**：清晰且有感，遠勝「叫使用者自己貼給 ChatGPT 問」——資料零上傳且內建法規門檻與得體日文模板。

### 功能有達到宣稱嗎？（功能核實）
- **整體達成度高，無孤兒元件或假按鈕**，但核對 `app.js` 實作後抓出 **5 個實質演算法與邊界漏洞**：
  1. **勾選 `savings === 0` 項目會誤算為「100% 全額可省」**（`app.js` `updateTotalsAndNotes` / `renderAll`）：計算 `potentialSavings` 時寫成 `result.savings > 0 ? result.savings : item.amount`。一旦使用者勾選 `cleaning`（¥38,500 以下時 `savings: 0`）、`shikikin`（正常押金 `savings: 0`）、`advance_rent`（前家賃 `savings: 0`）或自訂的 `Contract / Fixed` 項目進談判信，`#savingsOut` 會直接把整筆金額（例如 ¥90,000 前家賃）計入可省金額，導致 `#targetOut` 嚴重失真！
  2. **`cleaning` 正常價卻標成黃色 `Negotiable`**：`auditItem` 中 `cleaning` 若 `<= 50000` 回傳說明「正常市場範圍（`note_cleaning_ok`）」，狀態卻給 `'negotiable'` 而非 `'ok'`，導致 `#itemsMeta` 與 `#verdictSummary` 無端多出一個警告數。
  3. **月租為 `¥0` 時，違法仲介費會變成綠色 `OK`**：`auditItem` 判斷 `brokerage`、`reikin`、`shikikin` 都綁 `if (rent > 0 ...)`。若使用者先點 `Clear` 後忘了先填 `#rentInput`、直接填入 `仲介手数料 ¥93,500`，畫面會亮起綠色 `OK` 徽章，誤導性極高。
  4. **主動輸入超收仲介費不會自動勾選進信件**：`input.oninput` 僅對 `disinfection`、`support24`、`admin` 與自訂 `junk` 自動將 `negotiate` 設為 `true`；若使用者自己輸入超額 `brokerage`（如 `¥110,000`）或 `key_exchange`，必須額外記得手動按 `Include` 才會出現在右欄信件裡。
  5. **雙語調切換在多數項目上「按了沒變化」**：`buildJapaneseEmail` 中，`Polite` 與 `Cite Act` 僅對 `brokerage`、`admin`、`key_exchange` 有文字差異；`disinfection`、`support24`、`fire_insurance`、`reikin`、`guarantor` 與自訂項目在兩種語調下**輸出完全一模一樣**。另外 `#copyEmailBtn` 未檢查 `copyTextSafe()` 回傳的布林值，失敗時照樣跳出「已複製」Toast。

### 操作方式、任務流程與介面配置合理且最佳化了嗎？
- **手機單手流程嚴重斷裂（最大痛點）**：
  - DOM 順序為 `.rent-card` → `.items-card`（11 張獨立卡片＋新增表單）→ `.summary-card` → `.email-card`。手機版 `<860px` 打開後，使用者必須往下滑過約 **1,400px 的長表單牆**，才看得到 `#totalOut`、`#savingsOut` 與 `#copyEmailBtn`。邊看見積書邊輸數字時，完全沒有即時總額回饋，必須來回上下捲動確認。
  - `#copyEmailBtn` 雖然高度夠（48px），但位置在整頁最底端，無法隨時在拇指熱區觸發。
- **高風險誤觸：`#sampleBtn` 緊鄰 `#clearBtn` 且「零 Undo 覆寫」**：
  - `.rent-card` 右上角的 `#sampleBtn` 與 `#clearBtn` 皆為相同樣式的 `.btn-ghost` 並排。`#clearBtn` 貼心做了 8 秒 `#undoBar`，但旁邊的 `#sampleBtn` 一按下去卻會把 `undoSnapshot` 清空（`undoSnapshot = null`）並直接覆寫整份報價！剛辛苦輸完 10 筆數字的使用者若誤觸 `Sample`，心血瞬間蒸發、完全救不回來。
- **桌面粘滯欄溢位風險**：
  - `@media (min-width: 860px)` 設定 `.result-col { position: sticky; top: 16px; }`，但右側同時塞了 `.summary-card`（3 指標＋判決）、`.email-card`（標題＋說明＋物件名輸入＋13 行高度的 `#emailPreview`＋按鈕列）與 `.disclaimer-box`，整欄總高超過 750px；在 1366×768 或 1440×900 筆電視窗裡，粘滯後底部的 `#copyEmailBtn` 會被視窗底邊切掉。
- **數位輸入框手感瑕疵**：
  - 所有金額欄位（`input[inputmode="numeric"]`）為 `type="text"`，預設或清空後顯示 `0`，點入時不會自動全選（`select()`），且 `oninput` 不回寫去前導零，導致輸入時畫面上會一直顯示 `022000` 直到失焦才變 `22000`；輸入時亦無千分位分隔符，和結果區 `¥93,500` 格式不統一。
  - `#emailPreview` 設為 `readonly`，使用者若想在複製前順手補上自己的名字或預定入住日，只能複製後再去郵件 App 改。

### KISS 了嗎？最簡了嗎？
- **未達 80/20 克制**：
  - 預載範例讓首次打開就能看到效果是好的，但 11 個項目全數展開成大卡片（每張都有標題、副標、膠囊徽章、輸入框、大按鈕、說明句），造成視覺疲勞；實務上每張見積書通常只會有其中 5～7 項，其餘為 `¥0` 的項目依然佔滿整張卡片並顯示「`If ¥0 or not on your quote, leave at ¥0.`」，非常囉唆。
  - 主頁右側出現 6 顆實心深綠 `.neg-toggle` 按鈕，讓視線找不到唯一主角；其實 `Include / Included` 本質是一個**輕量勾選框（Checkbox / Pill Switch）**，不該用跟主要 CTA 完全同色的實心大色塊按鈕呈現。
  - 頂部文案如 `Target After Review`、`5 flagged · 6 in email` 偏分析儀表板腔，改成「預估可省」「調整後總額」「已選 6 項寫入信中」會更口語直覺。

### 有更好的做法嗎？
1. **「預設只展開有金額項目＋零值收進精簡補充列」**：將 11 項分為「已填金額／待核項目」與摺疊的「其他常見項目（點擊展開填入）」，首屏高度立刻砍半，專注度翻倍。
2. **手機端導入「吸底即時戰報＋主按鈕條」**：在 `<860px` 視窗底部固定一條精簡浮動條（顯示 `可省 ¥86,250` + 單一實心綠主按鈕 `複製敬語信` / `跳至信件`），徹底解決盲輸問題。
3. **「複製去識別化戰報」或整合 `mailto:`**：若不帶參數是為了隱私，至少可提供「複製純文字結果摘要（不含物件名）」給伴侶／室友討論；而主頁的 `Share` 若只分享空網址，應退回 `？` 選單頂端（依 R053），把主 CTA 旁的位置留給更實用的 `用郵件 App 開啟 (mailto:)` 或讓 `Copy Japanese Email` 獨佔唯一焦點。

---

## 3. 六大評審犀利點評

- **🎨 美學與視覺總監**：無印紙感底色與等寬數字非常有氣質，但左側 6 顆實心苔綠 `Included` 按鈕就像在素描本上貼滿螢光便利貼，直接搶走 `#copyEmailBtn` 唯一的視覺焦點；把 `.neg-toggle` 改為輕量描邊＋小勾選框，高級感馬上回來。
- **🖐️ 互動／流程與介面合理性審查員**：`#sampleBtn` 緊貼 `#clearBtn` 卻不給 Undo 是標準的資料毀滅陷阱；更嚴重的是 `potentialSavings` 在 `savings === 0` 時 fallback 加總整筆 `item.amount`，讓使用者一勾選押金或前家賃就以為自己能省下十萬日圓。
- **✂️ 80/20 減法極簡師**：為什麼一張給新手核對 5 個數字的工具，首屏要渲染 11 張三層結構卡片？把 `¥0` 的項目收進可點選的水平標籤列（Chip）或 `<details>`，沒用到的項目不該霸佔螢幕高度。
- **🚀 病毒傳播與分享顧問**：把只能分享「空白首頁網址」的 `#shareBtn` 放在主戰區，會讓想炫耀「我抓包仲介多收 8 萬日圓」的用戶點下去後一臉問號——**（與極簡師、領域專家衝突點）**：極簡師與隱私底線主張把純工具分享收進 `？`、只留唯一複製鈕；我則建議若要留在主頁，應改為「一鍵複製去識別化抓包戰報＋工具網址」，兼顧零個資與傳播力。
- **😈 魔鬼代言人**：你假設用戶願意把 11 個日文漢字項目逐字對照 PDF 一個個手動敲進數字，但真正拿著手機拍下見積書的人，最想做的其實是對照常見「地雷名稱」快速勾選；而且 `Cite Act` 切換後對消毒費、火災險毫無差別，會讓人懷疑這個切換開關是不是裝飾品。
- **🎯 領域／目標族群專家**：抓「管理費灌入仲介費計算」與「國交省原狀回復指南的換鎖費」非常內行！但既然做給外國租客用，`emailPreview` 卻鎖死 `readonly`，實務上大家常需要在信末加一句「可入住日與看房時間」，不讓微調有點綁手綁腳。

---

## 4. 🏆 Top 3 最該改的高槓桿升級建議

1. **修正演算法與資料保護三大地雷（零改版風險、立竿見影）**
   - **位置**：`app.js` 的 `auditItem()`、`updateTotalsAndNotes()` 與 `#sampleBtn.onclick`。
   - **改法**：
     - 將 `potentialSavings += result.savings > 0 ? result.savings : item.amount` 改為 `potentialSavings += result.savings`（或在 `auditItem` 明確區分「減免上限額」），同時將 `cleaning <= 50000` 改為 `status: 'ok'`、當 `rent === 0` 且 `brokerage > 0` 時提醒「請先輸入月租以計算上限」而非亮綠燈 `OK`。
     - 讓 `#sampleBtn.onclick` 同樣存入 `undoSnapshot` 並顯示 `#undoBar`（「已載入東京 1K 範例 · 元に戻す / Undo」），消除誤觸滅失資料的恐懼；並將 `#clearBtn` 改為無框文字危險警示樣式或移離 `#sampleBtn`。

2. **奪回「單一強調色」焦點並替手機加裝「吸底即時戰報條」**
   - **位置**：`style.css` 的 `.neg-toggle[aria-pressed="true"]`、`.primary-actions` 與 `<860px` 行動版版面。
   - **改法**：
     - 把 `.neg-toggle[aria-pressed="true"]` 從實心 `--accent` 綠底白字，降階為淺苔綠底＋細框＋打勾符號（`background: var(--ok-bg); color: var(--ok-ink); border-color: var(--accent);`），讓全頁只有 `#copyEmailBtn` 是實心深苔綠主強調按鈕。
     - 手機版新增一組 `position: sticky; bottom: 0` 精簡條（顯示 `可省 ¥86,250`＋單一按鈕 `跳至交涉信 / 複製`），並將桌面版 `#emailPreview` 的 `rows` 縮為 `9`～`10` 且移除 `readonly`，確保左側對帳時右側 `sticky` 欄按鈕不被筆電視窗裁切。

3. **遵循 R053 收起純網址分享，主頁執行 80/20 項目減法與真實語調差異**
   - **位置**：`.email-card` `.primary-actions`、`dialog` 頂端、`quoteList` 與 `buildJapaneseEmail()`。
   - **改法**：
     - 將純網址 `#shareBtn` 移入 `？` 視窗頂端（或改為「複製匿名省錢摘要」），讓主操作區單純聚焦於 `複製日文交涉信`。
     - `quoteList` 中金額為 `0` 的項目改用緊湊單行折疊（隱藏說明文字與 `Include` 按鈕，點擊才展開輸入），並補齊 `disinfection`、`fire_insurance`、`reikin` 在 `Cite Act` 模式下的法規／ガイドライン根拠句，讓切換按鈕每次點擊都有感。

---

## 5. 💎 最值得保留、千萬別改壞的原亮點

- **領域核心引擎的精準度**：`auditItem` 對 `仲介手数料` 偵測 `±100` 日圓誤差內是否偷含 `管理費`（`note_brokerage_mgmt`）是畫龍點睛的神級細節，請務必保留並把這項提示做得更顯眼。
- **跨語系設計哲學**：UI 依 `Class (A)` 支援英文／日文，但 `buildJapaneseEmail()` 堅持永遠輸出自然得體的日文商務敬語，完全命中「外國人看英文檢核、對日本仲介寄日文信」的真實場景。
- **無印良品紙感美學與隱私底線**：`#f5f3ec` 溫潤紙色、等寬 `tabular-nums`、零外部 CDN、零上傳、不把租金寫入分享 URL 的克制原則非常優秀，打磨互動時切勿加上浮誇配色或線上依賴。

---

## 6. 📋 給開發窗口的討論起手式（精準改版指令）

> 請針對 `jp-rent-audit` 進行 `v001 → v002` UX 與邏輯精修，維持無印紙感視覺與零上傳隱私底線：
> 1. **修邏輯漏洞**：在 `app.js` 修正 `potentialSavings` 對 `savings === 0` 項目誤加總全額的 Bug；`cleaning <= 50000` 改標 `ok`；`rent === 0` 時禁止將有金額的 `brokerage` 判為 `ok`；`#sampleBtn` 改為支援 `#undoBar` 復原；確認 `copyTextSafe()` 成功才跳 Toast，並拔除 `#emailPreview` 的 `readonly` 讓用戶可微調。
> 2. **還原單一焦點與差異化語調**：將 `.neg-toggle[aria-pressed="true"]` 改為淺綠細框勾選樣式（不再與 `#copyEmailBtn` 搶實心主強調色），補齊 `disinfection`／`fire_insurance`／`reikin` 在 `Cite Act` 模式下的法規／ガイドライン句型差異。
> 3. **優化手機與筆電體感**：為金額輸入框加上 `onfocus` 全選與即時去前導零；`quoteList` 中 `¥0` 項目改為單行緊湊列（不佔說明高度）；手機版 `<860px` 新增吸底即時省額＋跳轉／複製條；縮減 `#emailPreview` 預設高度確保桌面 `sticky` 欄不裁切按鈕；依 R053 將純網址 `#shareBtn` 移至 `？` 視窗頂端或改為匿名摘要分享。
> 完成后請重跑 `prepare-preview.mjs`、`verify.mjs` 與 `stability-smoke.mjs` 並更新檢核測試案例。
