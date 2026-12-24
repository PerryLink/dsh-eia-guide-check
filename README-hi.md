# dsh-eia-guide-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · ऑफ़लाइन स्थानीय केवल-पढ़ने वाला प्लगइन
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **5,688** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-eia-guide-check); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-eia-guide-check` पर्यावरण प्रभाव मूल्यांकन (EIA) तैयार करने वालों और अनुपालन समीक्षकों के लिए DeepSeek Harness (DSH) का एक ऑफ़लाइन, केवल-पढ़ने वाला चेकिंग प्लगइन है। यह JSON या YAML EIA तकनीकी दिशानिर्देश जांच सूची पढ़ता है और 7 डेटा-संचालित नियम (`EG-001` से `EG-007`) चलाता है।

![dsh-eia-guide-check tool card screenshot](docs/assets/dsh-eia-guide-check-tool-card-2026-12-13.png)

## त्वरित शुरुआत

### 1. प्लगइन इंस्टॉल करें

```bash
dsh plugin --profile <name> add dsh-eia-guide-check
```

या Git चैनल से इंस्टॉल करें:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-eia-guide-check
```

### 2. ऑफ़लाइन त्वरित जांच चलाएँ

पैकेज बनाएँ और बंडल किया गया नमूना (`samples/quickstart/input/EG-001-unsafe.json`) चलाएँ:

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs --json
```

अपेक्षित आउटपुट: `{"tool":"eia_guide_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":1}`.

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. DSH सत्र के अंदर चलाएँ

अपनी सूची पर `eia_guide_check` चलाने के लिए DeepSeek Harness से कहें:

```text
Run eia_guide_check on samples/quickstart/input/EG-001-unsafe.json.
```

## मुख्य क्षमताएँ

- **7 डेटा-संचालित जांच नियम (`EG-001`–`EG-007`)**: दिशानिर्देश नाम/कोड, `HJ <num>—<YYYY>` स्वरूप, स्थिति मान (`EG-003`), विधि/मानक उपस्थिति, डुप्लिकेट तत्व, प्रोजेक्ट/रिपोर्ट प्रकार हेडर और प्लेसहोल्डर जांचता है।
- **उद्धरण और गंभीरता सुरक्षा**: गंभीरता सीमा (`derived-from-principle` के लिए `warn`; `institutional-configuration` के लिए `info`) लागू करता है।
- **स्पष्ट `skipped` रिपोर्टिंग**: अनकॉन्फ़िगर जांचें (जैसे `EG-003`) चुपचाप पास होने के बजाय `skipped[]` में रिपोर्ट होती हैं।
- **मूल हेडर संरक्षण**: चीनी और अंग्रेज़ी कॉलम उपनामों का मिलान करते हुए मूल लेबल सुरक्षित रखता है।

## यह कैसे काम करता है

![dsh-eia-guide-check workflow diagram](docs/assets/dsh-eia-guide-check-flow-v5-light.svg)

1. स्रोत फ़ाइलों को बदले बिना `file` या इनलाइन `material` से JSON/YAML सूची लोड करता है।
2. 8 मानक कॉलम में हेडर और पंक्ति फ़ील्ड सामान्यीकृत करता है।
3. `EG-001`–`EG-007` का मूल्यांकन करता है और `issues[]` व `skipped[]` लिखता है।
4. संरचित `markdown` रिपोर्ट, `reportJson` और `summary` गिनती लौटाता है।

## कमांड, टूल और UI

प्लगइन DeepSeek Harness में 1 केवल-पढ़ने वाला (`R0`) टूल पंजीकृत करता है:

| टूल नाम | अनुमति स्तर | उद्देश्य |
| --- | --- | --- |
| `eia_guide_check` | `R0` (केवल-पढ़ने के लिए) | स्थानीय JSON/YAML EIA दिशानिर्देश सूची पढ़ता है और पंक्ति-स्तरीय निष्कर्ष लौटाता है |

पूर्ण पैरामीटर, फ़ील्ड मैपिंग और नियम विकल्पों के लिए [docs/configuration.md](docs/configuration.md) देखें।

## कॉन्फ़िगरेशन

मुख्य प्लगइन कॉन्फ़िगरेशन विकल्प नीचे सारांशित हैं:

| कुंजी | प्रकार | डिफ़ॉल्ट | विवरण |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/eia-guide-check.yaml` | प्लगइन रूट के सापेक्ष YAML नियम पैक का पथ |
| `disabledRules` | `string[]` | `[]` | अक्षम किए जाने वाले नियम ID (`skipped` में सूचीबद्ध) |
| `onlyRules` | `string[]` | `[]` | चलाने वाले नियम ID की अनुमति सूची; खाली होने पर सभी चलते हैं |
| `skipNotes` | `string` | `""` | प्रत्येक `skipped` कारण में जोड़ा गया वैकल्पिक नोट |
| `timeoutMs` | `number` | `120000` | मिलीसेकंड में सहयोगी टाइमआउट बजट |

नियम-स्तरीय पैरामीटर (`pattern`, `values`, `terms`) के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **केवल-पढ़ने के लिए और ऑफ़लाइन**: डिस्क पर कभी नहीं लिखता, नेटवर्क एक्सेस नहीं करता, बाहरी मॉडल कॉल नहीं करता।
- **अंतर्निहित दिशानिर्देश रजिस्ट्री नहीं**: सक्रिय HJ संस्करणों का कैटलॉग नहीं रखता।
- **स्थिति अनुमति सूची के लिए कॉन्फ़िगरेशन आवश्यक**: `EG-003` डिफ़ॉल्ट रूप से खाली `values` सूची के साथ आता है और `skipped` रिपोर्ट करता है।
- **रिक्त कोड प्रारूप नियम द्वारा छोड़े जाते हैं**: `EG-002` केवल भरे हुए `guideCode` मान जांचता है; रिक्त मान `EG-001` संभालता है।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25` (शुद्ध ESM)
- **संदर्भ मानक**: *पर्यावरण प्रभाव मूल्यांकन तकनीकी दिशानिर्देश* श्रृंखला, HJ 2.1

## विस्तार और उन्नत उपयोग

- **कस्टम नियम पैक**: `EG-003` `values` सेट करने या `EG-002` `pattern` बदलने के लिए `rules/eia-guide-check.yaml` कॉपी करें और `rulesFile` इंगित करें।
- **उप-तत्व नामकरण**: `EG-005` डुप्लिकेट चेतावनियों से बचने के लिए `element` में उप-आइटम शामिल करें।
- **अनइंस्टॉल**: `dsh plugin --profile <name> remove dsh-eia-guide-check` चलाएँ।

## सामान्य प्रश्न

**1. स्थिति कॉलम भरा होने पर भी `EG-003` क्यों छोड़ा गया?**  
`EG-003` खाली `values` सूची के साथ आता है ताकि आपकी शब्दावली का अनुमान न लगाए; इसे सक्रिय करने के लिए नियम पैक में `values` कॉन्फ़िगर करें।

**2. क्या `EG-002` बिना वर्ष के `HJ 2.3` जैसे कोड को चिह्नित करेगा?**  
हाँ। डिफ़ॉल्ट `pattern` चार-अंकीय वर्ष (जैसे `HJ 2.3—2018`) की अपेक्षा करता है।

**3. क्या यह सत्यापित करता है कि परियोजना को पूर्ण EIA रिपोर्ट चाहिए या फॉर्म?**  
नहीं। `EG-006` केवल जांचता है कि हेडर में `project` और `reportType` घोषित हैं।

## पारिस्थितिकी तंत्र और अंतरसंचालनीयता

यह प्लगइन PerryLink DSH प्लगइन परिवार का हिस्सा है और `dsh-permit-report-check` तथा `dsh-soilwater-check` के साथ जुड़ता है। [docs/family.md](docs/family.md) में सभी 99 प्लगइन देखें।

## विकास और लाइसेंस

### स्थानीय विकास और सत्यापन

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` और `check:lockfile` चलाता है।

### लाइसेंस

[Apache-2.0](LICENSE) लाइसेंस के तहत।

<!-- automd:footer -->
