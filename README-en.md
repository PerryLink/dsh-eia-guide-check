# dsh-eia-guide-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline local read-only plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,688** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-eia-guide-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-eia-guide-check` is an offline, read-only DeepSeek Harness (DSH) checking plugin for Environmental Impact Assessment (EIA) preparers and environmental compliance reviewers. It reads a JSON or YAML EIA technical guideline applicability checklist (project header plus one row per environmental element) and runs 7 data-driven rules (`EG-001` through `EG-007`) covering guideline traceability, code formatting, status allowlists, assessment method/standard entries, duplicate elements, header declarations, and template placeholders.

![dsh-eia-guide-check tool card screenshot](docs/assets/dsh-eia-guide-check-tool-card-2026-12-13.png)

## Quick Start

### 1. Install the Plugin

```bash
dsh plugin --profile <name> add dsh-eia-guide-check
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/EG-001-unsafe.json`)*


Or install from the Git channel:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-eia-guide-check
```

### 2. Run the Offline Quickstart Check

Build the package and run the bundled fixture (`samples/quickstart/input/EG-001-unsafe.json`):

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs --json
```

Expected output: `{"tool":"eia_guide_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":1}`.

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. Invoke Inside a DSH Session

Ask DeepSeek Harness to run `eia_guide_check` on your checklist:

```text
Run eia_guide_check on samples/quickstart/input/EG-001-unsafe.json.
```

## Core Capabilities

- **7 Data-Driven Checklist Rules (`EG-001`–`EG-007`)**: Checks guideline name/code presence, `HJ <num>—<YYYY>` code formatting, organization-configured status values (`EG-003`), method/standard presence, duplicate environmental elements, project/report-type headers, and placeholder tokens in the standard column.
- **Citation & Severity Guards**: Enforces severity caps (`derived-from-principle` capped at `warn`; `institutional-configuration` capped at `info`) and verifies citation metadata at load time.
- **Explicit Skip Reporting**: Unconfigured checks such as `EG-003` report themselves in `skipped[]` with reasons instead of passing silently.
- **Original Header Preservation**: Matches Chinese and English column aliases case- and punctuation-insensitively while referencing the checklist's original headers in findings.

## How It Works

![dsh-eia-guide-check workflow diagram](docs/assets/dsh-eia-guide-check-flow-v5-light.svg)

1. Loads the JSON or YAML EIA checklist from `file` or inline `material` without modifying source files.
2. Normalizes header and row fields across 8 canonical columns while preserving original labels and row indices.
3. Evaluates `EG-001`–`EG-007`, writing matched findings to `issues[]` and unconfigured or unrunnable checks to `skipped[]`.
4. Returns a structured `markdown` report, `reportJson`, and `summary` counts.

## Commands, Tools & UI

The plugin registers 1 read-only (`R0`) tool in DeepSeek Harness:

| Tool Name | Permission Level | Purpose |
| --- | --- | --- |
| `eia_guide_check` | `R0` (read-only) | Reads a local JSON/YAML EIA guideline checklist and returns row-level findings and summary counts |

For full tool parameters, field mappings, rule options, and standard references, see [docs/configuration.md](docs/configuration.md).

## Configuration

Key plugin configuration options are summarized below:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/eia-guide-check.yaml` | Path to the YAML rule pack relative to the plugin root |
| `disabledRules` | `string[]` | `[]` | Rule IDs to disable (listed in `skipped`) |
| `onlyRules` | `string[]` | `[]` | Allowlist of rule IDs to run; empty runs all rules |
| `skipNotes` | `string` | `""` | Optional note appended to each `skipped` reason |
| `timeoutMs` | `number` | `120000` | Cooperative timeout budget in milliseconds |

See [docs/configuration.md](docs/configuration.md) for rule-level parameters (`pattern`, `values`, `terms`) and profile patch examples.

## Security Boundaries, Permissions & Known Limitations

- **Read-Only & Offline**: Reads only caller-provided files or inline text; never writes to disk, accesses the network, or invokes external models.
- **No Built-In Guideline Registry**: Does not maintain a catalog of active HJ guideline editions or determine whether a chosen guideline, assessment level, or dispersion model is technically appropriate.
- **Status Allowlist Requires Configuration**: `EG-003` ships with an empty `values` list and reports `skipped` until you configure your organization's status vocabulary.
- **Blank Codes Skipped by Format Rule**: `EG-002` checks only populated `guideCode` values; blank entries are handled by `EG-001`.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1` (pure ESM)
- **Reference Standards**: *Technical Guidelines for Environmental Impact Assessment* series, HJ 2.1 (*General Programme*), and *Classified Management Directory of Environmental Impact Assessment for Construction Projects*

## Extensions & Advanced Usage

- **Customize Rule Packs**: Copy `rules/eia-guide-check.yaml` to set `EG-003` `values` or relax `EG-002` `pattern`, then point `rulesFile` to your custom YAML file.
- **Sub-Element Naming**: When evaluating multiple media under one element (e.g., surface water quality vs. sediment), include the sub-item in `element` to avoid `EG-005` duplicate warnings.
- **Uninstall**: Run `dsh plugin --profile <name> remove dsh-eia-guide-check` or remove the entry from your profile patch.

## FAQ

**1. Why was `EG-003` skipped even though the status column is filled?**  
`EG-003` ships with an empty `values` list so it does not assume your status vocabulary; configure `values` in the rule pack to activate it.

**2. Will `EG-002` flag a guideline code like `HJ 2.3` without a year?**  
Yes. The default `pattern` expects a four-digit year (e.g., `HJ 2.3—2018`). Adjust `pattern` in the rule pack if your checklist uses another convention.

**3. Does this plugin verify whether a project requires a full EIA report vs. a report form?**  
No. `EG-006` only verifies that `project` and `reportType` are declared in the header; classification accuracy remains a human review decision.

## Ecosystem & Interoperability

This plugin belongs to the PerryLink DSH plugin family and pairs naturally with `dsh-permit-report-check` and `dsh-soilwater-check` for environmental compliance pre-checks. Browse the full 99-plugin catalog in [docs/family.md](docs/family.md).

## Development & License

### Local Development & Verification

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executes `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, and `check:lockfile`.

### License

Licensed under the [Apache-2.0](LICENSE) License.

<!-- automd:footer -->
