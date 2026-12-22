# dsh-eia-guide-check 配置与规则参考

本文档列出 `dsh-eia-guide-check` 的插件配置项、工具输入参数、台账字段及 7 条内置规则（`EG-001`–`EG-007`）。

## 插件配置（`src/config.ts`）

| 配置项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/eia-guide-check.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表；停用规则会在报告 `skipped` 中列明 |
| `onlyRules` | `string[]` | `[]` | 仅运行指定的规则 ID 列表；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加在每条 `skipped` 原因后的机构备注 |
| `timeoutMs` | `number` | `120000` | 协作式超时预算（毫秒） |

### Profile Patch 覆盖示例

```yaml
- insert:
    - id: dsh-eia-guide-check
      name: dsh-eia-guide-check
      config:
        disabledRules: [EG-003]
        timeoutMs: 180000
```

## 工具参数（`eia_guide_check`）

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `file` | `string` | 本地 JSON 或 YAML 环评导则适用性核对表路径（与 `material` 二选一） |
| `material` | `string` | 内联 JSON 或 YAML 核对表文本（与 `file` 二选一） |
| `only` | `string[]` | 单次调用临时限定运行的规则 ID 列表 |

## 规范字段与列名

列名匹配忽略大小写、空格、下划线与连字符，报告保留原始列名：

- **表头字段**：`project`（项目名称）、`industry`（行业）、`reportType`（环评文件类型，如报告书/报告表/登记表）、`compiler`（编制单位）
- **行字段**：`element`（评价要素）、`guideName`（导则名称）、`guideCode`（导则编号代码）、`guideStatus`（导则状态）、`method`（评价方法）、`standard`（执行标准）

## 规则一览（`rules/eia-guide-check.yaml`）

| 规则 ID | 核对内容 | 级别 | 依据类型 | 可调规则参数 |
| --- | --- | --- | --- | --- |
| `EG-001` | 每条要素指明适用导则（`guideName` 或 `guideCode` 至少一项） | `warn` | `derived-from-principle` | — |
| `EG-002` | 导则编号符合通用形式（如 `HJ 2.3—2018`） | `warn` | `derived-from-principle` | `pattern`（编号正则，留空不报） |
| `EG-003` | 导则状态取自本机构配置的取值口径（出厂为空，默认 `skipped`） | `info` | `institutional-configuration` | `values`（如 `[现行, 已废止, 被替代, 部分适用]`） |
| `EG-004` | 填写了评价方法或执行标准（`method` 或 `standard` 至少一项） | `warn` | `derived-from-principle` | — |
| `EG-005` | 评价要素 `element` 不在表内重复登记（忽略空白） | `warn` | `derived-from-principle` | — |
| `EG-006` | 表头声明项目 `project` 与环评文件类型 `reportType` | `warn` | `derived-from-principle` | — |
| `EG-007` | 执行标准栏 `standard` 无未替换的模板占位符 | `warn` | `derived-from-principle` | `terms`（如 `【`、`】`、`XXX`、`待填`、`TBD`、`示例`） |

## 参考标准

- 《环境影响评价技术导则》系列（`EG-001`、`EG-002`）
- 本机构环评质量管理口径（`EG-003`）
- 《环境影响评价技术导则 总纲》HJ 2.1（`EG-004`、`EG-005`、`EG-007`）
- 《建设项目环境影响评价分类管理名录》（`EG-006`）
