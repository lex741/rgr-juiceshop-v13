# РГР з БПЗ — аудит захищеності OWASP Juice Shop (варіант 13)

**Профіль:** криптографічні недоліки (OWASP Top 10 A02 — Cryptographic Failures)

## Ціль аудиту
- OWASP Juice Shop, Node.js/TypeScript
- Версія: **v20.5.0**
- Повний хеш коміту: `ab1f9935be5aaaaab0e9f9cfe5daf6f237764f23`
- Готовий образ (етапи 1–3): `bkimminich/juice-shop:v20.5.0`

## Стенд (ізольований, без маршруту назовні)
Див. `stand/`. Запуск на хості з Docker:
```
docker network create --driver bridge --internal jsnet
docker run -d --name juiceshop --network jsnet bkimminich/juice-shop:v20.5.0
```

## Структура
- `stand/` — Dockerfile атакувального контейнера, docker-compose
- `artifacts/` — вивід інструментів (semgrep, gitleaks, npm audit, sbom)
- `exploits/` — скрипти підтвердження V1..V6
- `fixes/` — патчі виправлень
- `report/` — звіт (PDF)

## Доступ
Доступ на читання надано обліковому запису `sokolusha`.
