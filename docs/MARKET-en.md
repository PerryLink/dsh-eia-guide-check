# EIA Guideline Check (`dsh-eia-guide-check`)

An offline, read-only DeepSeek Harness (DSH) checking plugin for Environmental Impact Assessment (EIA) preparers and compliance reviewers. Reading JSON/YAML EIA guideline applicability checklists, it runs 7 data-driven rules (`EG-001`–`EG-007`) to audit guideline traceability, `HJ <num>—<YYYY>` code formatting, organization status allowlists, method/standard entries, duplicate elements, header declarations, and placeholder tokens.

## Core Capabilities

- **7 Data-Driven Checklist Rules (`EG-001`–`EG-007`)**: Checks guideline presence, `HJ` code format, organization-configured status values (`EG-003`), method/standard entries, duplicate elements, project/report-type headers, and standard-column placeholders.
- **Citation & Severity Guards**: Caps `derived-from-principle` rules at `warn` and `institutional-configuration` rules at `info`, verifying citation integrity at load time.
- **Explicit Skip Reporting**: Unconfigured checks (`EG-003`) self-report in `skipped[]` with reasons instead of passing silently.
- **Original Header Preservation**: Matches Chinese and English column aliases while citing the checklist's original headers and row numbers.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-eia-guide-check
```

Run the bundled sample (`samples/quickstart/input/EG-001-unsafe.json`) in chat right after installation:

> Run this check on the bundled sample and tell me how many issues were found and their severity levels.

## Security & Scope Boundaries

- **Offline & Read-Only**: Declares `network: false`, `writes: []`, and `external: []`; reads only caller-provided local files or inline text without modifying originals or calling external models.
- **Non-Adjudicative Scope**: Does not bundle a live HJ guideline registry or judge whether a chosen guideline, assessment level, or report-type classification is technically correct.
