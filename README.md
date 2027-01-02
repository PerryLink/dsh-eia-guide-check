# dsh-eia-guide-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,688**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-eia-guide-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-eia-guide-check` 是一款面向环评编制人员与环保管理岗的 DeepSeek Harness（DSH）纯本地只读核查插件。插件读取 JSON 或 YAML 格式的环评导则适用性核对表（项目表头 + 每条评价要素一行），依据随包规则库 `rules/eia-guide-check.yaml`（`EG-001`–`EG-007`）逐条核对适用导则指明情况、导则编号形式、导则状态口径、评价方法/执行标准填写、评价要素唯一性、表头项目与环评文件类型声明及模板占位符残留，输出可追溯的差异清单。

![dsh-eia-guide-check 工具卡片截图](docs/assets/dsh-eia-guide-check-tool-card-2026-12-13.png)

## 快速上手

### 1. 安装插件

```bash
dsh plugin --profile <name> add dsh-eia-guide-check
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/EG-001-unsafe.json`，零准备直接可测)*


或从 Git 通道安装最新主干版本：

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-eia-guide-check
```

### 2. 运行离线快速验证

构建仓库后可直接运行内置样例 `samples/quickstart/input/EG-001-unsafe.json`：

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs --json
```

预期输出摘要为 `{"tool":"eia_guide_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":1}`。

![快速上手运行截图](docs/assets/quickstart.png)

### 3. 在 DSH 会话中调用

向 DeepSeek Harness 发送自然语言指令即可触发 `eia_guide_check` 工具：

```text
请用 eia_guide_check 核对 samples/quickstart/input/EG-001-unsafe.json 这份环评导则适用性核对表。
```


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **7 条数据驱动规则（`EG-001`–`EG-007`）**：核对每条评价要素是否指明适用导则、导则编号是否符合 `HJ 数字—四位年份` 形式、导则状态是否落入机构取值清单（`EG-003`）、评价方法或执行标准填写情况、评价要素是否重复、表头项目与环评文件类型是否齐备以及执行标准栏是否残留占位符。
- **引文与严重级守卫**：规则库按 `derived-from-principle`（封顶 `warn`）与 `institutional-configuration`（封顶 `info`）严格区分依据类型，加载期校验引文完整性，不夸大依据。
- **未执行检查写入 `skipped`**：`EG-003` 在未配置本机构状态口径前主动报 `skipped` 而非静默通过，避免遗漏。
- **保留原始列名**：中英文列名匹配忽略大小写、空格、下划线与连字符，报告直接定位到台账原始栏名并附解析 `warnings`。

## 工作原理

![dsh-eia-guide-check 核验流程图](docs/assets/dsh-eia-guide-check-flow-v5-light.svg)

1. 通过 `file` 路径或 `material` 内联文本只读加载 JSON/YAML 环评导则核对表。
2. 将表头与行数据归一化至 8 个规范栏目，同时保留原始列名与行号。
3. 依次运行 `EG-001`–`EG-007`，将命中的问题写入 `issues[]`，将未配置或缺少必要列的检查写入 `skipped[]`。
4. 返回 `markdown` 报告、`reportJson` 与 `summary` 汇总计数。

## 命令、工具与界面

插件向 DeepSeek Harness 注册 1 个只读工具（`R0` 级别）：

| 工具名 | 权限级别 | 主要作用 |
| --- | --- | --- |
| `eia_guide_check` | `R0`（纯只读） | 读取本地 JSON/YAML 环评导则核对表并输出逐行差异报告与汇总计数 |

完整的工具参数、字段映射、全部 7 条规则及参考标准请查阅 [docs/configuration.md](docs/configuration.md)。

## 配置

常用插件配置项概览如下：

| 配置项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/eia-guide-check.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表（写入 `skipped`） |
| `onlyRules` | `string[]` | `[]` | 仅运行的规则 ID 列表；留空执行全部规则 |
| `skipNotes` | `string` | `""` | 附加在每条 `skipped` 原因后的机构备注 |
| `timeoutMs` | `number` | `120000` | 协作式超时预算（毫秒） |

规则级参数（如 `EG-002` 的 `pattern`、`EG-003` 的 `values`、`EG-007` 的 `terms`）及覆盖示例见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯只读与零外联**：仅读取调用方指定的本地文件或内联文本，不修改原件、不写盘、不联网、不调用模型。
- **不内置现行导则清单与要素映射**：插件不校验所选导则是否为现行最新版本、也不判定要素与导则的对应关系或评价等级/预测模型是否正确。
- **状态口径需由机构配置**：`EG-003` 出厂 `values` 为空（默认写入 `skipped`），需配置本单位状态取值（如 `[现行, 已废止, 被替代, 部分适用]`）后启用。
- **空编号不参与形式核对**：`EG-002` 仅核对已填写的 `guideCode` 形式，空值由 `EG-001` 统一提示。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`（纯 ESM 模块）
- **参考标准**：《环境影响评价技术导则》系列、《环境影响评价技术导则 总纲》（HJ 2.1）、《建设项目环境影响评价分类管理名录》

## 扩展与进阶

- **定制机构规则包**：复制 `rules/eia-guide-check.yaml`，配置 `EG-003` 的 `values` 或放宽 `EG-002` 的编号 `pattern`，再通过 `rulesFile` 指向新文件。
- **按介质拆分要素**：若同一要素（如地表水）分水质与底泥登记，请在 `element` 名称中写清子项以避免 `EG-005` 误报重复。
- **卸载插件**：运行 `dsh plugin --profile <name> remove dsh-eia-guide-check` 或从 profile patch 移除对应条目。

## FAQ

**1. 为什么导则状态栏填了「现行」，`EG-003` 却没有执行？**  
因为 `EG-003` 的 `values` 出厂为空，未配置本机构状态取值口径前会主动写入 `skipped`，配置后即自动核对。

**2. 导则编号写成 `HJ 2.3` 没有年份会被报出吗？**  
会。`EG-002` 默认按 `HJ 数字—四位年份` 形式核对；如本机构台账采用其他编号格式，可在规则库中放宽 `pattern`。

**3. 插件能判断某项目该用报告书还是报告表吗？**  
不能。`EG-006` 仅核对表头是否声明了 `project` 与 `reportType`，文件类型划分需结合《建设项目环境影响评价分类管理名录》人工确认。

## 生态与互操作

本插件隶属于 PerryLink DSH 插件家族，可与 `dsh-permit-report-check`、`dsh-soilwater-check` 等环保与工程合规核查插件协同运行。完整 99 插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

### 本地开发与验证

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 会依次执行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 与 `check:lockfile`。

### 许可证

本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
