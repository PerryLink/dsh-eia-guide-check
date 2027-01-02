# dsh-eia-guide-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule
<!-- /automd:compat -->

## Aperçu

`dsh-eia-guide-check` est un plugin local hors ligne en lecture seule pour DeepSeek Harness (DSH) destiné aux spécialistes de l'Évaluation d'Impact Environnemental (EIA). Il lit les listes d'applicabilité de guides techniques EIA en JSON ou YAML et exécute 7 règles basées sur les données (`EG-001`–`EG-007`) vérifiant la traçabilité des guides, le format `HJ <num>—<YYYY>`, la liste de statuts autorisés, les méthodes/normes, les doublons d'éléments, l'en-tête du projet et les espaces réservés.

![Carte d'outil dsh-eia-guide-check](docs/assets/dsh-eia-guide-check-tool-card-2026-12-13.png)

## Démarrage rapide

### 1. Installer le plugin

```bash
dsh plugin --profile <name> add dsh-eia-guide-check
```

### À essayer juste après l'installation

> Lance cette vérification sur l'exemple fourni et indique-moi combien d'anomalies sont détectées et leur niveau de gravité.

*(Exemple fourni : `samples/quickstart/input/EG-001-unsafe.json`)*

### 2. Vérification rapide hors ligne

Après compilation, exécutez l'exemple fourni (`samples/quickstart/input/EG-001-unsafe.json`) :

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs --json
```

Sortie attendue : `{"tool":"eia_guide_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":1}`.

![Résultat du démarrage rapide](docs/assets/quickstart.png)

## Capacités principales

- **7 règles pilotées par données (`EG-001`–`EG-007`)** : Vérifie présence du guide, format `HJ <num>—<YYYY>`, vocabulaire de statuts configuré (`EG-003`), méthode/norme, éléments dupliqués, en-tête et espaces réservés.
- **Garde-fous de citations et gravité** : Plafonne `derived-from-principle` à `warn` et `institutional-configuration` à `info` avec contrôle des citations au chargement.
- **Signalement explicite des omissions** : Les règles non configurées (`EG-003`) apparaissent dans `skipped[]` avec motif au lieu de passer silencieusement.
- **Conservation des en-têtes d'origine** : Reconnaît les alias chinois/anglais tout en citant les en-têtes et lignes d'origine.

## Fonctionnement

![Diagramme de flux dsh-eia-guide-check](docs/assets/dsh-eia-guide-check-flow-v5-light.svg)

1. Charge la liste JSON/YAML depuis `file` ou `material` en ligne sans modifier les originaux.
2. Normalise l'en-tête et les lignes sur 8 colonnes canoniques en conservant les libellés d'origine.
3. Évalue `EG-001`–`EG-007`, séparant les anomalies dans `issues[]` et les règles ignorées dans `skipped[]`.
4. Renvoie un rapport `markdown`, `reportJson` et `summary`.

## Commandes, outils et interface

Enregistre 1 outil en lecture seule (`R0`) dans DeepSeek Harness :

| Outil | Permission | Rôle |
| --- | --- | --- |
| `eia_guide_check` | `R0` (lecture seule) | Lit une liste locale JSON/YAML de guides EIA et renvoie les écarts par ligne et le résumé |

Tous les paramètres et règles sont détaillés dans [docs/configuration.md](docs/configuration.md).

## Configuration

Principales options du plugin :

| Clé | Type | Défaut | Description |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/eia-guide-check.yaml` | Chemin du fichier YAML relatif à la racine du plugin |
| `disabledRules` | `string[]` | `[]` | IDs de règles désactivées (listées dans `skipped`) |
| `onlyRules` | `string[]` | `[]` | Liste de règles à exécuter ; vide exécute tout |
| `skipNotes` | `string` | `""` | Note optionnelle ajoutée à chaque motif `skipped` |
| `timeoutMs` | `number` | `120000` | Budget de délai coopératif en millisecondes |

Paramètres de règles dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Lecture seule et hors ligne** : Lit uniquement les fichiers ou textes fournis ; aucune écriture disque, aucun appel réseau ni modèle externe.
- **Aucun registre de guides intégré** : Ne vérifie pas si l'édition HJ est en vigueur ni si le niveau d'évaluation ou le modèle est techniquement adapté.
- **Liste de statuts à configurer** : `EG-003` est livrée avec `values` vide et reste dans `skipped` jusqu'à configuration.
- **Codes vides** : `EG-002` vérifie uniquement les `guideCode` renseignés ; les champs vides relèvent de `EG-001`.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1` (ESM pur)
- **Normes de référence** : Série de Guides Techniques EIA, HJ 2.1 et Répertoire de Gestion Classifiée EIA

## Extensions et utilisation avancée

- **Jeux de règles personnalisés** : Copiez `rules/eia-guide-check.yaml` pour définir `EG-003` `values` ou ajuster `EG-002` `pattern`, puis indiquez `rulesFile`.
- **Nommage des sous-éléments** : Précisez le sous-élément dans `element` pour éviter les faux doublons `EG-005`.
- **Désinstallation** : Exécutez `dsh plugin --profile <name> remove dsh-eia-guide-check`.

## FAQ

**1. Pourquoi `EG-003` est-elle ignorée alors que la colonne statut est remplie ?**
`EG-003` est livrée avec `values` vide par défaut afin de ne pas présumer votre vocabulaire ; configurez-la pour l'activer.

**2. Un code `HJ 2.3` sans année est-il signalé par `EG-002` ?**
Oui. Le `pattern` par défaut attend une année à quatre chiffres. Adaptez-le dans votre fichier YAML si nécessaire.

**3. Le plugin détermine-t-il si le projet exige un rapport complet ou un formulaire ?**
Non. `EG-006` vérifie uniquement que `project` et `reportType` figurent dans l'en-tête.

## Écosystème et interopérabilité

Fait partie de la famille de plugins DSH PerryLink et complète `dsh-permit-report-check` et `dsh-soilwater-check`. Liste complète dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` exécute `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` et `check:lockfile`. Sous licence [Apache-2.0](LICENSE).
