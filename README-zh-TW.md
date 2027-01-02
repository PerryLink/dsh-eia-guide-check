# dsh-eia-guide-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本機唯讀外掛
<!-- /automd:compat -->

## 簡介

`dsh-eia-guide-check` 是一款面向環評編製人員與環保管理崗的 DeepSeek Harness（DSH）純本機唯讀核查外掛。外掛讀取 JSON 或 YAML 格式的環評導則適用性核對表（專案表頭 + 每條評價要素一行），依據隨包規則庫 `rules/eia-guide-check.yaml`（`EG-001`–`EG-007`）逐條核對適用導則指明情況、導則編號形式、導則狀態口徑、評價方法／執行標準填寫、評價要素唯一性、表頭專案與環評文件類型聲明及範本佔位符殘留，輸出可追溯的差異清單。

![dsh-eia-guide-check 工具卡片截圖](docs/assets/dsh-eia-guide-check-tool-card-2026-12-13.png)

## 快速上手

### 1. 安裝外掛

```bash
dsh plugin --profile <name> add dsh-eia-guide-check
```

### 裝完後第一句試試

> 用內建範例跑一次這項檢查，告訴我發現了幾條問題、分別是什麼級別。

*(內建範例路徑：`samples/quickstart/input/EG-001-unsafe.json`，零準備直接可測)*

### 2. 執行離線快速驗證

建置儲存庫後可直接執行內建範例 `samples/quickstart/input/EG-001-unsafe.json`：

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs --json
```

預期輸出摘要為 `{"tool":"eia_guide_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":1}`。

![快速上手執行截圖](docs/assets/quickstart.png)

## 核心能力

- **7 條資料驅動規則（`EG-001`–`EG-007`）**：核對每條評價要素是否指明適用導則、導則編號是否符合 `HJ 數字—四位年份` 形式、導則狀態是否落入機構取值清單（`EG-003`）、評價方法或執行標準填寫情況、評價要素是否重複、表頭專案與環評文件類型是否齊備以及執行標準欄是否殘留佔位符。
- **引文與嚴重級守衛**：規則庫依 `derived-from-principle`（封頂 `warn`）與 `institutional-configuration`（封頂 `info`）嚴格區分依據類型，載入期檢核引文完整性。
- **未執行檢查寫入 `skipped`**：`EG-003` 在未設定本機構狀態口徑前主動報 `skipped` 而非靜默通過。
- **保留原始欄名**：中英文欄名比對忽略大小寫、空格、底線與連字號，報告直接定位至台帳原始欄名並附解析 `warnings`。

## 工作原理

![dsh-eia-guide-check 核驗流程圖](docs/assets/dsh-eia-guide-check-flow-v5-light.svg)

1. 透過 `file` 路徑或 `material` 內聯文字唯讀載入 JSON/YAML 環評導則核對表。
2. 將表頭與列資料正規化至 8 個規範欄位，同時保留原始欄名與列號。
3. 依序執行 `EG-001`–`EG-007`，將命中問題寫入 `issues[]`，將未設定或缺少必要欄的檢查寫入 `skipped[]`。
4. 回傳 `markdown` 報告、`reportJson` 與 `summary` 彙總計數。

## 命令、工具與介面

外掛向 DeepSeek Harness 註冊 1 個唯讀工具（`R0` 級別）：

| 工具名 | 權限級別 | 主要作用 |
| --- | --- | --- |
| `eia_guide_check` | `R0`（純唯讀） | 讀取本機 JSON/YAML 環評導則核對表並輸出逐列差異報告與彙總計數 |

完整工具參數、欄位對應與全部 7 條規則請查閱 [docs/configuration.md](docs/configuration.md)。

## 設定

常用外掛設定項概覽如下：

| 設定項目 | 型別 | 預設值 | 說明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/eia-guide-check.yaml` | 規則庫檔案路徑（相對外掛套件根目錄） |
| `disabledRules` | `string[]` | `[]` | 停用的規則 ID 清單（寫入 `skipped`） |
| `onlyRules` | `string[]` | `[]` | 僅執行的規則 ID 清單；留空執行全部規則 |
| `skipNotes` | `string` | `""` | 附加在每條 `skipped` 原因後的機構備註 |
| `timeoutMs` | `number` | `120000` | 協作式逾時預算（毫秒） |

規則級參數與覆寫範例見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純唯讀與零外聯**：僅讀取呼叫方指定的本機檔案或內聯文字，不修改原件、不寫盤、不聯網、不呼叫模型。
- **不內建現行導則清單與要素對應**：不檢核所選導則是否為現行最新版本，也不判定要素與導則對應關係或評價等級是否正確。
- **狀態口徑需由機構設定**：`EG-003` 出廠 `values` 為空（預設寫入 `skipped`），需設定本單位狀態取值後啟用。
- **空編號不參與形式核對**：`EG-002` 僅核對已填寫的 `guideCode` 形式，空值由 `EG-001` 統一提示。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`（純 ESM 模組）
- **參考標準**：《環境影響評價技術導則》系列、《環境影響評價技術導則 總綱》（HJ 2.1）、《建設專案環境影響評價分類管理名錄》

## 擴充與進階

- **客製機構規則包**：複製 `rules/eia-guide-check.yaml`，設定 `EG-003` 的 `values` 或放寬 `EG-002` 的編號 `pattern`，再透過 `rulesFile` 指向新檔。
- **依介質拆分要素**：若同一要素分水質與底泥登記，請在 `element` 名稱中寫清子項以避免 `EG-005` 誤報重複。
- **移除外掛**：執行 `dsh plugin --profile <name> remove dsh-eia-guide-check`。

## FAQ

**1. 為什麼導則狀態欄填了「現行」，`EG-003` 卻沒有執行？**
因為 `EG-003` 的 `values` 出廠為空，未設定本機構狀態取值口徑前會主動寫入 `skipped`，設定後即自動核對。

**2. 導則編號寫成 `HJ 2.3` 沒有年份會被報出嗎？**
會。`EG-002` 預設依 `HJ 數字—四位年份` 形式核對；如本機構台帳採用其他格式，可在規則庫放寬 `pattern`。

**3. 外掛能判斷某專案該用報告書還是報告表嗎？**
不能。`EG-006` 僅核對表頭是否聲明了 `project` 與 `reportType`，文件類型劃分仍需人工確認。

## 生態與互操作

本外掛隸屬於 PerryLink DSH 外掛家族，可與 `dsh-permit-report-check`、`dsh-soilwater-check` 等環保與工程合規核查外掛協同執行。完整目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 會依序執行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 與 `check:lockfile`。本專案基於 [Apache-2.0](LICENSE) 授權條款開源。
