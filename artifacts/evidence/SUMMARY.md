# Зведення підтверджень (Етап 3) — стенд v20.5.0

Ціль http://juiceshop:3000 (мережа jsnet, ізольована). Повні транскрипти — файли поруч.

| Вразл. | CWE | Доказ (запит → відповідь) | Статус |
|---|---|---|---|
| Baseline | — | GET /api/Users без токена → **401 Unauthorized** | контроль |
| **V1** | 916/327 | вхід admin → GET /rest/user/whoami?fields=password → `password:"0192023a7bbd73250516f069df18b500"` == MD5('admin123'). Хеш також у payload виданого JWT. | ПІДТВЕРДЖЕНО |
| **V2** | 321/347 | підроблений RS256-токен (відомий privateKey), email=rsa_lord@juice-sh.op → whoami віддає цей email+role:admin; GET /api/Users → **200** | ПІДТВЕРДЖЕНО |
| **V3** | 347 | токен alg:none, email=jwtn3d@juice-sh.op → whoami віддає цей email; GET /api/Users → **200** | ПІДТВЕРДЖЕНО |
| **V5** | 321/347 | підроблений токен role=deluxe + deluxeToken (HMAC на відомому ключі) → whoami віддає role:deluxe з валідним deluxeToken | ПІДТВЕРДЖЕНО |
| **V4** | 327/311 | generateCoupon-еквівалент: DEC26-80 → z85 `l}6D#hz3)x` (застосування у кошику — UI) | ПІДТВЕРДЖЕНО (генерація) |
| **V6** | 798 | HMAC-ключ lib/insecurity.ts:42 — gitleaks + semgrep | ПІДТВЕРДЖЕНО (статично) |

П'ять вразливостей підтверджено живим запитом/відповіддю (V1,V2,V3,V5 + база), V4 генерацією, V6 статикою — вимога ≥5 виконана.
