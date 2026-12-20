# Тріаж знахідок (Етап 2)

Juice Shop v20.5.0, commit ab1f9935be5aaaaab0e9f9cfe5daf6f237764f23.
Інструменти: semgrep (власні крипто-правила), gitleaks, npm audit, CycloneDX, njsscan.

## Істинні (у межах криптопрофілю)
| Знахідка | Інструмент | Файл:рядок | CWE | → |
|---|---|---|---|---|
| Хеш паролів MD5 без солі | semgrep `weak-password-hash-md5` | lib/insecurity.ts:41; models/user.ts:73 | 327/916/759 | V1 |
| Захардкоджений приватний RSA-ключ | semgrep `hardcoded-rsa-private-key` + gitleaks `private-key` | lib/insecurity.ts:21 | 321 | V2 |
| jwt.verify без `algorithms` | semgrep `jwt-verify-without-algorithms` | lib/insecurity.ts:189 (+55 jws.verify) | 347 | V3 |
| deluxeToken на публічному privateKey | ручний аналіз коду | lib/insecurity.ts:150 | 321/347 | V5 |
| Купон z85 (кодування як «шифр») | ручний аналіз коду | lib/insecurity.ts:97–99 | 327/311 | V4 |
| Захардкоджений HMAC-ключ | semgrep `hardcoded-hmac-key` + gitleaks | lib/insecurity.ts:42 | 798 | V6 |

## Поза профілем / хибнопозитивні
| Знахідка | Інструмент | Вердикт | Обґрунтування |
|---|---|---|---|
| 70 вразливостей залежностей (10 crit/26 high) | npm audit | істинні, поза профілем | зафіксовано як залишковий ризик + план оновлення |
| ~74 інші «секрети» | gitleaks | хибнопозитивні для профілю | тест-фікстури (test/), сід-дані (data/static/users.yml), приклади у frontend |
| 0 знахідок | njsscan | — | ruleset не покриває MD5/JWT-патерни; залишено як факт прогону |

SBOM: artifacts/sbom.json (934 компоненти). SARIF: artifacts/semgrep.sarif (4 крипто-знахідки).
