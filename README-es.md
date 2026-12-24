# dsh-eia-guide-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Complemento local de solo lectura sin conexión
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,688** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-eia-guide-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-eia-guide-check` es un complemento verificador de solo lectura y sin conexión para DeepSeek Harness (DSH) orientado a redactores de Evaluación de Impacto Ambiental (EIA) y revisores de cumplimiento ambiental. Lee listas JSON o YAML de aplicabilidad de directrices técnicas EIA (encabezado de proyecto + una fila por elemento ambiental) y ejecuta 7 reglas basadas en datos (`EG-001` a `EG-007`) que cubren trazabilidad de directrices, formato de códigos, listas de estados permitidos, métodos/normas de evaluación, elementos duplicados, declaraciones de encabezado y marcadores de plantilla.

![dsh-eia-guide-check tool card screenshot](docs/assets/dsh-eia-guide-check-tool-card-2026-12-13.png)

## Inicio rápido

### 1. Instalar el complemento

```bash
dsh plugin --profile <name> add dsh-eia-guide-check
```

O instálelo desde el canal Git:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-eia-guide-check
```

### 2. Ejecutar la verificación rápida sin conexión

Compile el paquete y ejecute el ejemplo incluido (`samples/quickstart/input/EG-001-unsafe.json`):

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs --json
```

Salida esperada: `{"tool":"eia_guide_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":1}`.

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. Invocar dentro de una sesión DSH

Pida a DeepSeek Harness que ejecute `eia_guide_check` en su lista:

```text
Run eia_guide_check on samples/quickstart/input/EG-001-unsafe.json.
```

## Capacidades principales

- **7 reglas basadas en datos (`EG-001`–`EG-007`)**: Verifica presencia de nombre/código de directriz, formato `HJ <num>—<YYYY>`, valores de estado configurados por la organización (`EG-003`), presencia de método/norma, elementos ambientales duplicados, encabezados de proyecto/tipo de informe y marcadores de posición.
- **Protecciones de citas y severidad**: Limita las severidades (`derived-from-principle` a `warn`; `institutional-configuration` a `info`) y verifica los metadatos de cita al cargar.
- **Informe explícito de omitidos**: Las verificaciones no configuradas como `EG-003` se informan en `skipped[]` con sus motivos en lugar de aprobarse en silencio.
- **Preservación de encabezados originales**: Reconoce alias de columna en chino e inglés manteniendo las etiquetas originales en los hallazgos.

## Cómo funciona

![dsh-eia-guide-check workflow diagram](docs/assets/dsh-eia-guide-check-flow-v5-light.svg)

1. Carga la lista EIA JSON o YAML desde `file` o `material` en línea sin modificar los archivos de origen.
2. Normaliza los campos de encabezado y fila en 8 columnas canónicas preservando las etiquetas e índices originales.
3. Evalúa `EG-001`–`EG-007`, escribiendo hallazgos en `issues[]` y reglas omitidas en `skipped[]`.
4. Devuelve un informe `markdown` estructurado, `reportJson` y recuentos `summary`.

## Comandos, herramientas e interfaz

El complemento registra 1 herramienta de solo lectura (`R0`) en DeepSeek Harness:

| Herramienta | Nivel de permiso | Propósito |
| --- | --- | --- |
| `eia_guide_check` | `R0` (solo lectura) | Lee una lista local JSON/YAML de directrices EIA y devuelve hallazgos por fila y recuentos |

Para parámetros completos, mapeo de campos, opciones de reglas y referencias normativas, consulte [docs/configuration.md](docs/configuration.md).

## Configuración

Las principales opciones de configuración del complemento se resumen a continuación:

| Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/eia-guide-check.yaml` | Ruta al paquete de reglas YAML relativa a la raíz del complemento |
| `disabledRules` | `string[]` | `[]` | IDs de reglas a desactivar (incluidas en `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista permitida de IDs de reglas; vacía ejecuta todas |
| `skipNotes` | `string` | `""` | Nota opcional añadida a cada motivo en `skipped` |
| `timeoutMs` | `number` | `120000` | Presupuesto de tiempo de espera cooperativo en milisegundos |

Consulte [docs/configuration.md](docs/configuration.md) para parámetros de regla (`pattern`, `values`, `terms`) y ejemplos de perfil.

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura y sin conexión**: Solo lee archivos o texto en línea proporcionados; nunca escribe en disco, accede a la red ni invoca modelos externos.
- **Sin registro integrado de directrices**: No mantiene un catálogo de ediciones activas de HJ ni determina la idoneidad técnica de una directriz, nivel o modelo.
- **Lista de estados requiere configuración**: `EG-003` viene con `values` vacío y se informa como `skipped` hasta que configure su vocabulario.
- **Códigos en blanco omitidos por la regla de formato**: `EG-002` solo verifica valores `guideCode` rellenados; los vacíos los gestiona `EG-001`.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25` (ESM puro)
- **Normas de referencia**: Serie de *Directrices Técnicas para Evaluación de Impacto Ambiental*, HJ 2.1 y Directorio de Gestión Clasificada de EIA

## Extensiones y uso avanzado

- **Personalizar paquetes de reglas**: Copie `rules/eia-guide-check.yaml` para configurar `EG-003` `values` o relajar `EG-002` `pattern`, y apunte `rulesFile` a su YAML personalizado.
- **Nomenclatura de subelementos**: Incluya el subelemento en `element` para evitar advertencias duplicadas de `EG-005`.
- **Desinstalación**: Ejecute `dsh plugin --profile <name> remove dsh-eia-guide-check`.

## Preguntas frecuentes

**1. ¿Por qué se omitió `EG-003` aunque la columna de estado esté llena?**  
`EG-003` viene con `values` vacío para no asumir su vocabulario; configúrelo en el paquete de reglas para activarlo.

**2. ¿`EG-002` marcará un código como `HJ 2.3` sin año?**  
Sí. El `pattern` predeterminado espera un año de cuatro dígitos (ej.: `HJ 2.3—2018`). Ajústelo si usa otra convención.

**3. ¿Este complemento verifica si un proyecto requiere informe completo o formulario?**  
No. `EG-006` solo verifica que `project` y `reportType` estén declarados en el encabezado.

## Ecosistema e interoperabilidad

Pertenece a la familia de complementos DSH de PerryLink y se combina con `dsh-permit-report-check` y `dsh-soilwater-check`. Explore el catálogo de 99 complementos en [docs/family.md](docs/family.md).

## Desarrollo y licencia

### Desarrollo local y verificación

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`.

### Licencia

Bajo licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
