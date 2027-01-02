# `dsh-eia-guide-check` 截图分镜（Screenshot Storyboard）

用于指导 DSH Desktop 市场展示与 README 视觉资产补拍（推荐分辨率 `1440×900`，脱敏样例数据）。

## 镜头 1：工具卡片与逐行差异定位（已有实拍：`docs/assets/dsh-eia-guide-check-tool-card-2026-12-13.png`）
- **输入样例**：`samples/quickstart/input/EG-001-unsafe.json`
- **展示重点**：`eia_guide_check` 工具卡片展示 `issueCount: 1`（`warn: 1`）与 `skippedCount: 1`（`EG-003` 待配置本机构状态口径），并精确定位到台账原始列名与行号。

## 镜头 2：快速上手首跑与 JSON 报告（已有实拍：`docs/assets/quickstart.png`）
- **操作步骤**：发送首跑提示词或执行 `node samples/quickstart/run.mjs --json`。
- **展示重点**：展示 `EG-001`–`EG-007` 离线核对结果与 `warn`/`info` 严重级封顶提示。

## 镜头 3：机构状态口径定制与 `rulesFile` 切换（可选补拍）
- **操作步骤**：在自定义 `rulesFile` 中为 `EG-003` 配置 `values: [现行, 已废止, 被替代, 部分适用]` 后重新运行核对。
- **展示重点**：展示从 `skipped` 转为正式核对的效果及纯本地只读（`network: false`）权限标识。
