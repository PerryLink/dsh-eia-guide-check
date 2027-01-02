# dsh-eia-guide-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den `0.4.1-alpha.1` PTC-Standardmodus) · Node `^24.22.3 || >=26.13.1` · Lokales Offline-Nur-Lese-Plugin
<!-- /automd:compat -->

## Überblick

`dsh-eia-guide-check` ist ein lokales Offline-Nur-Lese-Prüfplugin für DeepSeek Harness (DSH) für Umweltverträglichkeitsprüfungen (UVP/EIA). Es liest JSON/YAML-Checklisten zur Leitfaden-Anwendbarkeit und prüft mit 7 datengetriebenen Regeln (`EG-001`–`EG-007`) Nachvollziehbarkeit, `HJ <num>—<YYYY>`-Format, Status-Wertelisten, Bewertungsmethoden/Standards, doppelte Elemente, Projektkopfdaten und Platzhalter.

![dsh-eia-guide-check Werkzeugkarte](docs/assets/dsh-eia-guide-check-tool-card-2026-12-13.png)

## Schnellstart

### 1. Plugin installieren

```bash
dsh plugin --profile <name> add dsh-eia-guide-check
```

### Direkt nach der Installation ausprobieren

> Führe diese Prüfung mit dem mitgelieferten Beispiel aus und nenne mir die Anzahl der Befunde sowie deren Schweregrade.

*(Mitgeliefertes Beispiel: `samples/quickstart/input/EG-001-unsafe.json`)*

### 2. Offline-Schnellprüfung ausführen

Nach dem Build das Beispiel `samples/quickstart/input/EG-001-unsafe.json` ausführen:

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs --json
```

Erwartete Ausgabe: `{"tool":"eia_guide_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":1}`.

![Schnellstart-Ergebnis](docs/assets/quickstart.png)

## Kernfunktionen

- **7 datengetriebene Regeln (`EG-001`–`EG-007`)**: Prüft Leitfadenangabe, `HJ <num>—<YYYY>`-Format, konfigurierte Statuswerte (`EG-003`), Methode/Standard, doppelte Elemente, Kopfdaten und Platzhalter.
- **Zitat- und Schweregradschutz**: Begrenzt `derived-from-principle` auf `warn` und `institutional-configuration` auf `info` und prüft Zitate beim Laden.
- **Explizite `skipped`-Meldung**: Unkonfigurierte Regeln wie `EG-003` werden mit Begründung in `skipped[]` ausgegeben statt stillschweigend zu bestehen.
- **Originale Spaltennamen**: Erkennt chinesische und englische Spaltenaliase und nennt im Bericht die Originalüberschriften samt Zeilennummer.

## Funktionsweise

![dsh-eia-guide-check Ablaufdiagramm](docs/assets/dsh-eia-guide-check-flow-v5-light.svg)

1. Lädt die JSON/YAML-Checkliste schreibgeschützt über `file` oder Inline-`material`.
2. Normalisiert Kopf- und Zeilendaten auf 8 Standardspalten unter Beibehaltung der Originalbezeichnungen.
3. Bewertet `EG-001`–`EG-007` und trennt Befunde in `issues[]` sowie übersprungene Regeln in `skipped[]`.
4. Gibt `markdown`-Bericht, `reportJson` und `summary` zurück.

## Befehle, Werkzeuge & UI

Registriert 1 Nur-Lese-Werkzeug (`R0`) in DeepSeek Harness:

| Werkzeug | Berechtigung | Zweck |
| --- | --- | --- |
| `eia_guide_check` | `R0` (Nur-Lese) | Liest lokale JSON/YAML-EIA-Checklisten und liefert zeilenweise Abweichungen und Summen |

Alle Parameter und 7 Regeln stehen in [docs/configuration.md](docs/configuration.md).

## Konfiguration

Wichtige Plugin-Optionen:

| Schlüssel | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/eia-guide-check.yaml` | Pfad zum YAML-Regelpaket relativ zum Plugin-Stammverzeichnis |
| `disabledRules` | `string[]` | `[]` | Deaktivierte Regel-IDs (werden unter `skipped` gelistet) |
| `onlyRules` | `string[]` | `[]` | Positivliste auszuführender Regel-IDs; leer führt alle aus |
| `skipNotes` | `string` | `""` | Optionale Notiz für jede `skipped`-Begründung |
| `timeoutMs` | `number` | `120000` | Kooperatives Timeout-Budget in Millisekunden |

Regelparameter stehen in [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Nur-Lese & Offline**: Liest ausschließlich angegebene Dateien oder Inline-Text; keine Schreibvorgänge, kein Netzwerk, keine externen Modelle.
- **Kein integriertes Leitfadenregister**: Prüft nicht, ob eine HJ-Ausgabe aktuell ist oder ob Bewertungsstufe bzw. Modell fachlich korrekt sind.
- **Statusliste konfigurierbar**: `EG-003` hat standardmäßig ein leeres `values`-Array und meldet `skipped`, bis eigene Werte hinterlegt sind.
- **Leere Codes**: `EG-002` prüft nur gefüllte `guideCode`-Werte; leere Felder behandelt `EG-001`.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den `0.4.1-alpha.1` PTC-Standardmodus)
- **Node.js**: `^24.22.3 || >=26.13.1` (reines ESM)
- **Referenznormen**: Technische EIA-Leitfäden, HJ 2.1 und Klassifiziertes EIA-Verzeichnis

## Erweiterungen & fortgeschrittene Nutzung

- **Eigene Regelpakete**: `rules/eia-guide-check.yaml` kopieren, `EG-003` `values` oder `EG-002` `pattern` anpassen und über `rulesFile` einbinden.
- **Unterelemente benennen**: Bei mehreren Medien unter einem Element das Unterelement in `element` angeben, um `EG-005`-Duplikatwarnungen zu vermeiden.
- **Deinstallation**: `dsh plugin --profile <name> remove dsh-eia-guide-check` ausführen.

## FAQ

**1. Warum wurde `EG-003` übersprungen, obwohl die Statusspalte ausgefüllt ist?**
`EG-003` wird mit leerem `values` ausgeliefert, um kein Vokabular vorwegzunehmen; nach Konfiguration wird die Regel aktiv.

**2. Meldet `EG-002` einen Code wie `HJ 2.3` ohne Jahreszahl?**
Ja. Das Standard-`pattern` erwartet eine vierstellige Jahreszahl und kann im Regelpaket angepasst werden.

**3. Entscheidet das Plugin zwischen vollständigem EIA-Bericht und Berichtsformular?**
Nein. `EG-006` prüft nur, ob `project` und `reportType` im Kopf angegeben sind.

## Ökosystem & Interoperabilität

Teil der PerryLink-DSH-Pluginfamilie; ergänzt `dsh-permit-report-check` und `dsh-soilwater-check`. Übersicht in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` führt `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` und `check:lockfile` aus. Lizenziert unter [Apache-2.0](LICENSE).
