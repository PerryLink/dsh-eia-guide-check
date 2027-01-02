# dsh-eia-guide-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · Node `^24.22.3 || >=26.13.1` · 完全オフライン・ローカル読み取り専用プラグイン
<!-- /automd:compat -->

## 概要

`dsh-eia-guide-check` は、環境影響評価（EIA）作成担当者および環境コンプライアンス審査向けの DeepSeek Harness（DSH）ローカル読み取り専用チェックプラグインです。JSON/YAML 形式の EIA 技術ガイドライン適用チェックリストを読み込み、同梱ルールパック `rules/eia-guide-check.yaml`（`EG-001`–`EG-007`）により適用ガイドライン記載、番号形式、ステータス許容値、評価手法・適用基準、要素重複、ヘッダー宣言、テンプレートプレースホルダー残存を行単位で検証します。

![dsh-eia-guide-check ツールカード](docs/assets/dsh-eia-guide-check-tool-card-2026-12-13.png)

## クイックスタート

### 1. プラグインのインストール

```bash
dsh plugin --profile <name> add dsh-eia-guide-check
```

### インストール直後に試す一言

> 同梱サンプルでチェックを実行し、検出件数と重大度レベルを教えてください。

*(同梱サンプル：`samples/quickstart/input/EG-001-unsafe.json`)*

### 2. オフラインクイック検証

ビルド後、同梱サンプル `samples/quickstart/input/EG-001-unsafe.json` を実行できます：

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs --json
```

期待出力：`{"tool":"eia_guide_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":1}`。

![クイックスタート実行結果](docs/assets/quickstart.png)

## 主な機能

- **7 つのデータ駆動ルール（`EG-001`–`EG-007`）**：ガイドライン名／番号、`HJ <番号>—<4桁年>` 形式、組織設定ステータス一覧（`EG-003`）、評価手法／基準、重複要素、ヘッダー宣言、プレースホルダー残存を検証します。
- **引用・重大度ガード**：`derived-from-principle` は上限 `warn`、`institutional-configuration` は上限 `info` とし、読み込み時に引用整合性を検証します。
- **明示的な `skipped` 報告**：未設定の `EG-003` は黙って通過せず `skipped[]` に理由付きで記録します。
- **元列名の保持**：中英列名エイリアスを吸収しつつ、レポートには元の列名と行番号を出力します。

## 動作の仕組み

![dsh-eia-guide-check ワークフロー図](docs/assets/dsh-eia-guide-check-flow-v5-light.svg)

1. `file` パスまたはインライン `material` から JSON/YAML チェックリストを読み取り専用で読み込みます。
2. ヘッダーと行データを 8 標準列に正規化しつつ、元列名と行番号を保持します。
3. `EG-001`–`EG-007` を評価し、検出結果を `issues[]`、未設定・未実行項目を `skipped[]` へ出力します。
4. `markdown` レポート、`reportJson`、`summary` を返却します。

## コマンド・ツール・UI

DeepSeek Harness に読み取り専用ツール（`R0`）を 1 つ登録します：

| ツール名 | 権限レベル | 目的 |
| --- | --- | --- |
| `eia_guide_check` | `R0`（読み取り専用） | ローカル JSON/YAML の EIA ガイドライン表を読み込み、行単位の差異と集計を出力 |

パラメータや 7 ルールの詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

主なプラグイン設定項目は以下のとおりです：

| キー | 型 | 既定値 | 説明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/eia-guide-check.yaml` | パッケージルート基準の YAML ルールファイルパス |
| `disabledRules` | `string[]` | `[]` | 無効化するルール ID 一覧（`skipped` に記録） |
| `onlyRules` | `string[]` | `[]` | 実行対象ルール ID の限定リスト（空で全実行） |
| `skipNotes` | `string` | `""` | 各 `skipped` 理由に付加する組織メモ |
| `timeoutMs` | `number` | `120000` | 協調タイムアウト予算（ミリ秒） |

ルール固有パラメータは [docs/configuration.md](docs/configuration.md) をご覧ください。

## セキュリティ境界・権限・既知の制限

- **完全オフライン・読み取り専用**：指定ファイルまたはインラインテキストのみを読み取り、書き込み・通信・外部モデル呼び出しを行いません。
- **最新ガイドライン一覧は非同梱**：選択された HJ ガイドラインの最新版判定や評価等級・予測モデルの技術妥当性は判断しません。
- **ステータス語彙は組織設定が必要**：`EG-003` の `values` は初期値空のため設定前は `skipped` になります。
- **空番号は形式検査対象外**：`EG-002` は入力済み `guideCode` のみを検査し、空欄は `EG-001` が扱います。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）
- **Node.js**：`^24.22.3 || >=26.13.1`（純粋 ESM）
- **参照規格**：環境影響評価技術ガイドライン群、HJ 2.1（総綱）、建設プロジェクト環境影響評価分類管理目録

## 拡張と応用

- **カスタムルールパック**：`rules/eia-guide-check.yaml` を複製して `EG-003` の `values` や `EG-002` の `pattern` を調整し、`rulesFile` で指定できます。
- **サブ要素の明記**：同一媒体を複数行で管理する場合は `element` にサブ項目を含め、`EG-005` の重複誤検知を防ぎます。
- **アンインストール**：`dsh plugin --profile <name> remove dsh-eia-guide-check` を実行します。

## FAQ

**1. ステータス列に値が入っているのに `EG-003` がスキップされるのはなぜですか？**
`EG-003` の `values` は既定で空のため、組織のステータス一覧を設定するまで明示的に `skipped` になります。

**2. 年号なしの `HJ 2.3` は検出されますか？**
はい。既定の `pattern` は 4 桁の年号を要求します。別形式を使う場合はルールファイルで調整してください。

**3. 報告書か報告表かの区分を自動判定できますか？**
いいえ。`EG-006` はヘッダーの `project` と `reportType` の記載有無のみを確認します。

## エコシステムと相互運用

PerryLink DSH プラグインファミリーの一員であり、`dsh-permit-report-check` や `dsh-soilwater-check` と組み合わせて利用できます。一覧は [docs/family.md](docs/family.md) をご覧ください。

## 開発とライセンス

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` は `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained`、`check:lockfile` を実行します。[Apache-2.0](LICENSE) ライセンスで公開されています。
