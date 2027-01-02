# dsh-eia-guide-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원) · Node `^24.22.3 || >=26.13.1` · 오프라인 로컬 읽기 전용 플러그인
<!-- /automd:compat -->

## 개요

`dsh-eia-guide-check`은 환경영향평가(EIA) 작성 담당자와 환경 규제 검토자를 위한 DeepSeek Harness(DSH) 오프라인 읽기 전용 검증 플러그인입니다. JSON/YAML 형식의 EIA 기술 지침 적용성 체크리스트를 읽어 내장 규칙 팩 `rules/eia-guide-check.yaml`(`EG-001`–`EG-007`)으로 지침 명시 여부, 번호 형식, 상태 허용 목록, 평가 방법/적용 기준, 요소 중복, 헤더 선언 및 플레이스홀더 잔존을 행 단위로 점검합니다.

![dsh-eia-guide-check 도구 카드](docs/assets/dsh-eia-guide-check-tool-card-2026-12-13.png)

## 빠른 시작

### 1. 플러그인 설치

```bash
dsh plugin --profile <name> add dsh-eia-guide-check
```

### 설치 후 바로 해볼 첫 질문

> 내장 샘플로 이 검사를 실행해서 발견된 이슈 개수와 심각도를 알려줘.

*(내장 샘플: `samples/quickstart/input/EG-001-unsafe.json`)*

### 2. 오프라인 빠른 검증

빌드 후 내장 샘플 `samples/quickstart/input/EG-001-unsafe.json`을 실행할 수 있습니다:

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs --json
```

예상 출력: `{"tool":"eia_guide_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":1}`.

![빠른 시작 실행 결과](docs/assets/quickstart.png)

## 핵심 기능

- **7개 데이터 기반 규칙(`EG-001`–`EG-007`)**: 지침명/번호 기재, `HJ <번호>—<4자리연도>` 형식, 기관 상태 허용 목록(`EG-003`), 평가 방법/기준 기재, 중복 요소, 헤더 선언, 플레이스홀더 잔존을 점검합니다.
- **인용 및 심각도 가드**: `derived-from-principle`은 최대 `warn`, `institutional-configuration`은 최대 `info`로 제한하며 로드 시 인용 무결성을 검증합니다.
- **명시적 `skipped` 보고**: 미설정된 `EG-003`은 조용히 통과시키지 않고 사유와 함께 `skipped[]`에 기록합니다.
- **원본 열 이름 보존**: 중/영문 열 별칭을 유연하게 매칭하면서 보고서에는 원본 열 이름과 행 번호를 그대로 표시합니다.

## 작동 방식

![dsh-eia-guide-check 워크플로](docs/assets/dsh-eia-guide-check-flow-v5-light.svg)

1. `file` 경로 또는 인라인 `material`로 JSON/YAML 체크리스트를 읽기 전용으로 불러옵니다.
2. 헤더와 행 데이터를 8개 표준 열로 정규화하되 원본 열 이름과 행 번호를 유지합니다.
3. `EG-001`–`EG-007`을 순차 실행하여 발견 항목은 `issues[]`, 미설정 항목은 `skipped[]`에 기록합니다.
4. `markdown` 보고서, `reportJson`, `summary`를 반환합니다.

## 명령, 도구 및 UI

DeepSeek Harness에 읽기 전용(`R0`) 도구 1개를 등록합니다:

| 도구명 | 권한 수준 | 주요 역할 |
| --- | --- | --- |
| `eia_guide_check` | `R0`(읽기 전용) | 로컬 JSON/YAML EIA 지침 체크리스트를 읽어 행별 차이 보고서와 요약 집계 출력 |

전체 파라미터와 7개 규칙 상세는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 설정

주요 플러그인 설정 옵션은 다음과 같습니다:

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/eia-guide-check.yaml` | 패키지 루트 기준 YAML 규칙 파일 경로 |
| `disabledRules` | `string[]` | `[]` | 비활성화할 규칙 ID 목록(`skipped`에 기록) |
| `onlyRules` | `string[]` | `[]` | 실행할 규칙 ID 허용 목록(비우면 전체 실행) |
| `skipNotes` | `string` | `""` | 각 `skipped` 사유 뒤에 붙는 기관 메모 |
| `timeoutMs` | `number` | `120000` | 협력 타임아웃 예산(밀리초) |

규칙별 세부 옵션은 [docs/configuration.md](docs/configuration.md)에서 확인할 수 있습니다.

## 보안 경계, 권한 및 알려진 제한 사항

- **오프라인 및 읽기 전용**: 지정 파일이나 인라인 텍스트만 읽으며 파일 쓰기, 네트워크 통신, 외부 모델 호출이 없습니다.
- **현행 지침 목록 미내장**: 선택한 HJ 지침의 최신 여부나 평가 등급·예측 모델의 기술적 적정성은 판정하지 않습니다.
- **상태 어휘 구성 필요**: `EG-003`의 `values`는 기본값이 비어 있어 구성 전까지 `skipped`로 보고됩니다.
- **빈 번호는 형식 검사 제외**: `EG-002`는 입력된 `guideCode`만 검사하며 공란은 `EG-001`이 처리합니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원)
- **Node.js**: `^24.22.3 || >=26.13.1` (순수 ESM)
- **참고 기준**: 환경영향평가 기술지침 시리즈, HJ 2.1(총강), 건설사업 환경영향평가 분류관리명록

## 확장 및 고급 활용

- **사용자 정의 규칙 팩**: `rules/eia-guide-check.yaml`을 복사해 `EG-003` `values`나 `EG-002` `pattern`을 조정한 뒤 `rulesFile`로 지정하세요.
- **세부 요소 구분**: 동일 매체를 여러 행으로 관리할 경우 `element`에 하위 항목을 명시해 `EG-005` 중복 경고를 피하세요.
- **제거**: `dsh plugin --profile <name> remove dsh-eia-guide-check`를 실행합니다.

## FAQ

**1. 상태 열이 채워져 있는데 `EG-003`이 건너뛰어지는 이유는 무엇인가요?**
`EG-003`의 `values`가 출고 시 비어 있으므로 기관의 상태 목록을 설정하기 전까지 `skipped`로 표시됩니다.

**2. 연도 없는 `HJ 2.3` 형식도 탐지되나요?**
네. 기본 `pattern`은 4자리 연도를 요구합니다. 다른 형식을 사용한다면 규칙 파일에서 `pattern`을 수정하세요.

**3. 보고서와 보고표 구분을 자동으로 판단하나요?**
아니요. `EG-006`은 헤더의 `project`와 `reportType` 기재 여부만 확인합니다.

## 생태계 및 상호운용성

PerryLink DSH 플러그인 패밀리의 일부이며 `dsh-permit-report-check`, `dsh-soilwater-check`와 함께 사용할 수 있습니다. 전체 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check`는 `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, `check:lockfile`을 순차 실행합니다. [Apache-2.0](LICENSE) 라이선스로 배포됩니다.
