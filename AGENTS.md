# jp-rent-audit 專案規則

此為獨立的 GitHub Pages Web App（`賃貸初期費用監査機 / Japan Rent Audit`）。開工與交接先讀 `../webapp-kit/AGENTS.md` 及其共用章節、本專案 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md` 與 `docs/RIGHTS.md`。

## 本專案特有需求與專案例外

- **地區類別與標記**：屬 `languages.md` 定義之 **(A) 硬法規／硬格式地區限定 App**，地區代碼為 `JP`（ISO 3166-1 alpha-2），公開清單 `webApps` 收錄時須標記 `data-region="JP"`。
- **語系豁免條款**：依 `languages.md`「(A) 類硬地區限定免硬翻 18 語系 UI 豁免條款」，產品內文 UI 僅提供目標地區母語 **日文 (`ja`)** ＋ **英文 (`en`)**，其餘語系安全回退至 `en`；公開清單 `tools/directory-names.json` 仍維持完整 18 語系簡短名稱並標明適用日本（Japan）。
- **版本狀態**：首版依 `publishing.md` 標記為 `v001 · Beta`（`version.js` 保持 `'v001'`，頁首版號旁顯示低調 `· Beta`），待後續實機打磨並通過 5 角色黑盒假人驗貨（Persona QA）後再移除 `Beta` 標記。
- **離線單檔外連白名單**：`tools/verify.mjs` 與 `tools/history.mjs` 僅放行 `#otherApps` (`https://peterkuo.github.io/webApps/`) 與 `#feedback` (`https://peterkuo.github.io/webApps/feedback/?...`) 兩條靜態說明連結，其餘任何外部連線或 CDN 一律禁止。
- **法規與試算免責**：宅建業法第46条報酬上限（含消費税 10% 基準 0.55× / 1.1×）、民法第622条の2及國交省原状回復ガイドライン試算均於主頁結果區與「？」說明頁標明「僅供本機試算參考，非正式法律／稅務意見」。
