# dsh-eia-guide-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão da `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local somente leitura e offline
<!-- /automd:compat -->

## Visão geral

`dsh-eia-guide-check` é um plugin offline somente leitura para DeepSeek Harness (DSH) voltado a especialistas em Avaliação de Impacto Ambiental (EIA). Ele lê listas de aplicabilidade de diretrizes técnicas EIA em JSON/YAML e executa 7 regras baseadas em dados (`EG-001`–`EG-007`) cobrindo rastreabilidade de diretrizes, formato `HJ <num>—<YYYY>`, lista de status permitidos, métodos e normas, elementos duplicados, cabeçalho do projeto e marcadores de posição.

![Cartão da ferramenta dsh-eia-guide-check](docs/assets/dsh-eia-guide-check-tool-card-2026-12-13.png)

## Início rápido

### 1. Instalar o plugin

```bash
dsh plugin --profile <name> add dsh-eia-guide-check
```

### Experimente logo após instalar

> Execute esta verificação no exemplo incluído e informe quantos problemas foram encontrados e seus níveis de severidade.

*(Exemplo incluído: `samples/quickstart/input/EG-001-unsafe.json`)*

### 2. Executar verificação rápida offline

Após compilar, execute o exemplo incluído (`samples/quickstart/input/EG-001-unsafe.json`):

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs --json
```

Saída esperada: `{"tool":"eia_guide_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":1}`.

![Resultado de início rápido](docs/assets/quickstart.png)

## Recursos principais

- **7 regras orientadas a dados (`EG-001`–`EG-007`)**: Verifica presença de diretriz, formato `HJ <num>—<YYYY>`, vocabulário de status configurado (`EG-003`), método/norma, elementos duplicados, cabeçalho e marcadores de posição.
- **Guardas de citações e severidade**: Limita `derived-from-principle` a `warn` e `institutional-configuration` a `info`, validando citações no carregamento.
- **Relato explícito de `skipped`**: Regras não configuradas como `EG-003` são registradas em `skipped[]` com motivo em vez de passarem em silêncio.
- **Preservação de cabeçalhos originais**: Reconhece colunas em chinês e inglês citando os títulos e números de linha originais.

## Como funciona

![Fluxograma dsh-eia-guide-check](docs/assets/dsh-eia-guide-check-flow-v5-light.svg)

1. Carrega a lista JSON/YAML via `file` ou `material` inline sem modificar os originais.
2. Normaliza cabeçalho e linhas em 8 colunas canônicas preservando rótulos originais e índices de linha.
3. Avalia `EG-001`–`EG-007`, separando achados em `issues[]` e regras omitidas em `skipped[]`.
4. Retorna o relatório `markdown`, `reportJson` e `summary`.

## Comandos, ferramentas e interface

Registra 1 ferramenta somente leitura (`R0`) no DeepSeek Harness:

| Ferramenta | Permissão | Finalidade |
| --- | --- | --- |
| `eia_guide_check` | `R0` (somente leitura) | Lê uma lista local JSON/YAML de diretrizes EIA e retorna achados por linha e resumo |

Parâmetros completos e regras em [docs/configuration.md](docs/configuration.md).

## Configuração

Principais opções do plugin:

| Chave | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/eia-guide-check.yaml` | Caminho do pacote YAML relativo à raiz do plugin |
| `disabledRules` | `string[]` | `[]` | IDs de regras desabilitadas (listadas em `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista de regras a executar; vazio executa todas |
| `skipNotes` | `string` | `""` | Nota opcional anexada a cada motivo em `skipped` |
| `timeoutMs` | `number` | `120000` | Orçamento cooperativo de timeout em milissegundos |

Parâmetros de regra em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura e offline**: Lê apenas arquivos ou texto fornecidos; não grava em disco, não acessa a rede nem chama modelos externos.
- **Sem catálogo embutido de diretrizes vigentes**: Não verifica se a diretriz HJ é a versão vigente nem julga adequação técnica de modelos ou níveis.
- **Lista de status requer configuração**: `EG-003` vem com `values` vazio e reporta `skipped` até que o vocabulário seja configurado.
- **Códigos vazios**: `EG-002` valida apenas `guideCode` preenchidos; valores vazios são tratados por `EG-001`.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão da `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (ESM puro)
- **Normas de referência**: Série de Diretrizes Técnicas de EIA, HJ 2.1 e Diretório de Gestão Classificada de EIA

## Extensões e uso avançado

- **Pacotes personalizados**: Copie `rules/eia-guide-check.yaml` para configurar `EG-003` `values` ou ajustar `EG-002` `pattern` e aponte via `rulesFile`.
- **Nomes de subelementos**: Inclua o subitem em `element` para evitar alertas duplicados em `EG-005`.
- **Desinstalar**: Execute `dsh plugin --profile <name> remove dsh-eia-guide-check`.

## Perguntas frequentes

**1. Por que `EG-003` foi ignorada mesmo com a coluna de status preenchida?**
`EG-003` vem com `values` vazio por padrão para não presumir o vocabulário da organização; configure-o para ativar a regra.

**2. `EG-002` sinaliza um código como `HJ 2.3` sem ano?**
Sim. O `pattern` padrão espera ano com quatro dígitos. Ajuste no pacote YAML se usar outra convenção.

**3. O plugin define se o projeto exige relatório completo ou formulário?**
Não. `EG-006` verifica apenas se `project` e `reportType` estão declarados no cabeçalho.

## Ecossistema e interoperabilidade

Parte da família de plugins DSH da PerryLink, complementando `dsh-permit-report-check` e `dsh-soilwater-check`. Lista completa em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`. Licenciado sob [Apache-2.0](LICENSE).
