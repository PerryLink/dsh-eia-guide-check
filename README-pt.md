# dsh-eia-guide-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,688** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-eia-guide-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-eia-guide-check` é um plugin verificador offline e somente leitura para o DeepSeek Harness (DSH) voltado a elaboradores de Avaliação de Impacto Ambiental (EIA) e revisores de conformidade ambiental. Ele lê listas JSON ou YAML de aplicabilidade de diretrizes técnicas EIA (cabeçalho do projeto + uma linha por elemento ambiental) e executa 7 regras orientadas a dados (`EG-001` a `EG-007`) cobrindo rastreabilidade, formatação de códigos, listas de status permitidos, métodos/normas de avaliação, elementos duplicados, cabeçalhos e marcadores de modelo.

![dsh-eia-guide-check tool card screenshot](docs/assets/dsh-eia-guide-check-tool-card-2026-12-13.png)

## Início rápido

### 1. Instalar o plugin

```bash
dsh plugin --profile <name> add dsh-eia-guide-check
```

Ou instale pelo canal Git:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-eia-guide-check
```

### 2. Executar a verificação rápida offline

Compile o pacote e execute o exemplo incluído (`samples/quickstart/input/EG-001-unsafe.json`):

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs --json
```

Saída esperada: `{"tool":"eia_guide_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":1}`.

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. Invocar dentro de uma sessão DSH

Peça ao DeepSeek Harness para executar `eia_guide_check` na sua lista:

```text
Run eia_guide_check on samples/quickstart/input/EG-001-unsafe.json.
```

## Principais recursos

- **7 regras orientadas a dados (`EG-001`–`EG-007`)**: Verifica presença de nome/código da diretriz, formato `HJ <num>—<YYYY>`, valores de status configurados pela organização (`EG-003`), presença de método/norma, elementos ambientais duplicados, cabeçalhos de projeto/tipo de relatório e marcadores de posição.
- **Guardas de citação e severidade**: Limita severidades (`derived-from-principle` em `warn`; `institutional-configuration` em `info`) e valida metadados de citação no carregamento.
- **Relatório explícito de ignorados**: Verificações não configuradas como `EG-003` aparecem em `skipped[]` com motivos em vez de passar silenciosamente.
- **Preservação de cabeçalhos originais**: Corresponde aliases de coluna em chinês e inglês mantendo os rótulos originais nos achados.

## Como funciona

![dsh-eia-guide-check workflow diagram](docs/assets/dsh-eia-guide-check-flow-v5-light.svg)

1. Carrega a lista EIA JSON ou YAML de `file` ou `material` inline sem modificar arquivos de origem.
2. Normaliza campos de cabeçalho e linha em 8 colunas canônicas preservando rótulos e índices originais.
3. Avalia `EG-001`–`EG-007`, gravando achados em `issues[]` e regras ignoradas em `skipped[]`.
4. Retorna relatório `markdown` estruturado, `reportJson` e contagens `summary`.

## Comandos, ferramentas e interface

O plugin registra 1 ferramenta somente leitura (`R0`) no DeepSeek Harness:

| Ferramenta | Nível de permissão | Finalidade |
| --- | --- | --- |
| `eia_guide_check` | `R0` (somente leitura) | Lê uma lista local JSON/YAML de diretrizes EIA e retorna achados por linha e contagens |

Para parâmetros completos, mapeamento de campos, opções de regra e referências normativas, consulte [docs/configuration.md](docs/configuration.md).

## Configuração

As principais opções de configuração do plugin estão resumidas abaixo:

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/eia-guide-check.yaml` | Caminho para o pacote de regras YAML relativo à raiz do plugin |
| `disabledRules` | `string[]` | `[]` | IDs de regras a desativar (listadas em `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista permitida de IDs de regras; vazia executa todas |
| `skipNotes` | `string` | `""` | Nota opcional anexada a cada motivo em `skipped` |
| `timeoutMs` | `number` | `120000` | Orçamento cooperativo de timeout em milissegundos |

Consulte [docs/configuration.md](docs/configuration.md) para parâmetros de regra (`pattern`, `values`, `terms`) e exemplos de patch.

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura e offline**: Lê apenas arquivos ou texto inline fornecidos; nunca grava em disco, acessa a rede ou invoca modelos externos.
- **Sem registro embutido de diretrizes**: Não mantém catálogo de edições ativas de HJ nem determina adequação técnica de diretrizes, níveis ou modelos.
- **Lista de status requer configuração**: `EG-003` vem com `values` vazio e reporta `skipped` até que você configure seu vocabulário.
- **Códigos em branco ignorados pela regra de formato**: `EG-002` verifica apenas valores `guideCode` preenchidos; vazios são tratados por `EG-001`.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25` (ESM puro)
- **Normas de referência**: Série de *Diretrizes Técnicas para Avaliação de Impacto Ambiental*, HJ 2.1 e Diretório de Gestão Classificada de EIA

## Extensões e uso avançado

- **Personalizar pacotes de regras**: Copie `rules/eia-guide-check.yaml` para definir `EG-003` `values` ou flexibilizar `EG-002` `pattern`, e aponte `rulesFile` para seu arquivo YAML.
- **Nomenclatura de subelementos**: Inclua o subitem em `element` para evitar avisos de duplicidade de `EG-005`.
- **Desinstalação**: Execute `dsh plugin --profile <name> remove dsh-eia-guide-check`.

## Perguntas frequentes

**1. Por que `EG-003` foi ignorado mesmo com a coluna de status preenchida?**  
`EG-003` vem com `values` vazio para não assumir seu vocabulário; configure-o no pacote de regras para ativá-lo.

**2. O `EG-002` sinaliza um código como `HJ 2.3` sem ano?**  
Sim. O `pattern` padrão espera um ano de quatro dígitos (ex.: `HJ 2.3—2018`). Ajuste-o se usar outra convenção.

**3. Este plugin verifica se um projeto exige relatório completo ou formulário?**  
Não. `EG-006` verifica apenas se `project` e `reportType` estão declarados no cabeçalho.

## Ecossistema e interoperabilidade

Pertence à família de plugins DSH da PerryLink e combina com `dsh-permit-report-check` e `dsh-soilwater-check`. Navegue pelo catálogo de 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

### Desenvolvimento local e verificação

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`.

### Licença

Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
