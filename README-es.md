# dsh-eia-guide-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local de solo lectura sin conexión
<!-- /automd:compat -->

## Descripción general

`dsh-eia-guide-check` es un plugin local de solo lectura sin conexión para DeepSeek Harness (DSH) orientado a especialistas en Evaluación de Impacto Ambiental (EIA). Lee listas de verificación de aplicabilidad de guías técnicas EIA en JSON o YAML y ejecuta 7 reglas basadas en datos (`EG-001`–`EG-007`) que comprueban trazabilidad de guías, formato `HJ <num>—<YYYY>`, lista de estados permitidos, métodos y normas, elementos duplicados, cabecera del proyecto y marcadores de posición.

![Tarjeta de herramienta dsh-eia-guide-check](docs/assets/dsh-eia-guide-check-tool-card-2026-12-13.png)

## Inicio rápido

### 1. Instalar el plugin

```bash
dsh plugin --profile <name> add dsh-eia-guide-check
```

### Prueba esto primero tras instalar

> Ejecuta esta comprobación con el ejemplo incluido y dime cuántos problemas encontró y de qué gravedad son.

*(Ejemplo incluido: `samples/quickstart/input/EG-001-unsafe.json`)*

### 2. Verificación rápida sin conexión

Tras compilar, ejecuta el ejemplo incluido (`samples/quickstart/input/EG-001-unsafe.json`):

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs --json
```

Salida esperada: `{"tool":"eia_guide_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":1}`.

![Resultado de inicio rápido](docs/assets/quickstart.png)

## Capacidades principales

- **7 reglas basadas en datos (`EG-001`–`EG-007`)**: Verifica presencia de guía, formato `HJ <num>—<YYYY>`, vocabulario de estados configurado (`EG-003`), método/norma, elementos duplicados, cabecera y marcadores de posición.
- **Guardas de citas y gravedad**: Limita `derived-from-principle` a `warn` e `institutional-configuration` a `info`, validando citas al cargar.
- **Omisiones explícitas**: Reglas no configuradas como `EG-003` se registran en `skipped[]` con motivo en lugar de aprobarse en silencio.
- **Conservación de encabezados originales**: Reconoce alias en chino e inglés citando el encabezado y fila originales en el informe.

## Cómo funciona

![Diagrama de flujo dsh-eia-guide-check](docs/assets/dsh-eia-guide-check-flow-v5-light.svg)

1. Carga la lista JSON/YAML desde `file` o `material` en línea sin modificar el original.
2. Normaliza cabecera y filas en 8 columnas canónicas conservando etiquetas originales e índices de fila.
3. Evalúa `EG-001`–`EG-007`, separando hallazgos en `issues[]` y reglas omitidas en `skipped[]`.
4. Devuelve el informe `markdown`, `reportJson` y el resumen `summary`.

## Comandos, herramientas e interfaz

Registra 1 herramienta de solo lectura (`R0`) en DeepSeek Harness:

| Herramienta | Permiso | Propósito |
| --- | --- | --- |
| `eia_guide_check` | `R0` (solo lectura) | Lee una lista local JSON/YAML de guías EIA y devuelve hallazgos por fila y resumen |

Consulta todos los parámetros y reglas en [docs/configuration.md](docs/configuration.md).

## Configuración

Opciones principales del plugin:

| Clave | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/eia-guide-check.yaml` | Ruta al paquete YAML relativa a la raíz del plugin |
| `disabledRules` | `string[]` | `[]` | IDs de reglas desactivadas (anotadas en `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista de reglas a ejecutar; vacío ejecuta todas |
| `skipNotes` | `string` | `""` | Nota opcional añadida a cada motivo en `skipped` |
| `timeoutMs` | `number` | `120000` | Presupuesto de tiempo cooperativo en milisegundos |

Consulta parámetros de regla en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura y sin conexión**: Lee solo archivos o texto proporcionados por el usuario; nunca escribe en disco, accede a la red ni llama a modelos externos.
- **Sin registro integrado de guías vigentes**: No verifica si la guía HJ es la edición vigente ni si el nivel de evaluación o modelo es técnicamente adecuado.
- **Lista de estados configurable**: `EG-003` viene con `values` vacío y reporta `skipped` hasta configurar tu vocabulario.
- **Códigos vacíos**: `EG-002` solo verifica `guideCode` rellenados; los vacíos corresponden a `EG-001`.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (ESM puro)
- **Normas de referencia**: Serie de Guías Técnicas de EIA, HJ 2.1 y Directorio de Gestión Clasificada de EIA

## Extensiones y uso avanzado

- **Paquetes personalizados**: Copia `rules/eia-guide-check.yaml` para configurar `EG-003` `values` o ajustar `EG-002` `pattern` y apúntalo con `rulesFile`.
- **Nomenclatura de subelementos**: Incluye el subelemento en `element` para evitar falsos duplicados en `EG-005`.
- **Desinstalar**: Ejecuta `dsh plugin --profile <name> remove dsh-eia-guide-check`.

## Preguntas frecuentes

**1. ¿Por qué se omitió `EG-003` si la columna de estado está rellena?**
`EG-003` viene con `values` vacío por defecto para no asumir tu vocabulario interno; configúralo para activarlo.

**2. ¿Marca `EG-002` un código como `HJ 2.3` sin año?**
Sí. El `pattern` predeterminado exige año de cuatro dígitos. Ajústalo en tu paquete YAML si usas otra convención.

**3. ¿Determina si el proyecto requiere informe completo o formulario?**
No. `EG-006` solo comprueba que `project` y `reportType` estén declarados en la cabecera.

## Ecosistema e interoperabilidad

Pertenece a la familia de plugins DSH de PerryLink y se complementa con `dsh-permit-report-check` y `dsh-soilwater-check`. Lista completa en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`. Licenciado bajo [Apache-2.0](LICENSE).
