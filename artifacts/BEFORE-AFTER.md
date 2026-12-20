# Порівняння «до/після» (Етап 4)

Стенд: той самий ізольований jsnet. Образ «до» — bkimminich/juice-shop:v20.5.0;
образ «після» — власний juiceshop-fixed:v20.5.0 (гілка fixes, нова пара ключів).

## Динаміка (ті самі запити проти запущеного застосунку)
| Перевірка | До | Після |
|---|---|---|
| Baseline /api/Users без токена | 401 | 401 |
| V1: whoami?fields=password | повертає `0192023a7bbd73250516f069df18b500` (MD5) | без поля password; збережений пароль — `scrypt$...` |
| V2: forged signed JWT (rsa_lord) | whoami повертає email+role; /api/Users 200 | whoami `{}`; /api/Users 401 |
| V3: unsigned JWT (alg:none, jwtn3d) | whoami повертає email; /api/Users 200 | whoami `{}`; /api/Users 401 |
| V5: forged deluxe JWT | whoami повертає role=deluxe | whoami `{}` |
| Контроль: вхід admin/admin123 | працює (пароль md5) | працює (пароль scrypt) |

Докази: artifacts/evidence-before/ (до), artifacts/evidence-after/ (після).

## Статика (повторний прогін інструментів на коді)
| Інструмент | До | Після |
|---|---|---|
| gitleaks (lib/) | знайдено private-key у insecurity.ts:21 | no leaks found |
| semgrep (крипто-правила) | 4 знахідки: hardcoded-rsa-private-key, weak-password-hash-md5, hardcoded-hmac-key, jwt-verify-without-algorithms | 1: weak-password-hash-md5 (несекретна функція hash для ID замовлень/email-шаблонів) |

Артефакти: artifacts/after/semgrep-after.txt, artifacts/after/gitleaks-after.json.

## Відповідність вразливостей і виправлень
| Вразл. | Виправлення | Комміт/файл |
|---|---|---|
| V1 | scrypt (сіль+timingSafeEqual) у setter/login/2fa/changePassword; whoami не віддає password | fixes/patched/{lib/insecurity.ts, models/user.ts, routes/login.ts, routes/2fa.ts, routes/changePassword.ts, routes/currentUser.ts} |
| V2 | приватний ключ із env/файлу, нова пара ключів | lib/insecurity.ts |
| V3 | явна перевірка header.alg==RS256 у verify/isAuthorized/updateAuthenticatedUsers | lib/insecurity.ts |
| V4 | купон з HMAC-підписом замість z85 | lib/insecurity.ts |
| V5 | старий ключ недійсний (нова пара) → підробка deluxe-токена неможлива | lib/insecurity.ts |
| V6 | HMAC-ключ випадковий/з env | lib/insecurity.ts |
