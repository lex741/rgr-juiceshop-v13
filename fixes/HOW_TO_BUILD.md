# Етап 4 — збірка виправленого образу та регресія (Windows + Docker Desktop)

Стенд із Фази 3 має працювати (мережа jsnet, образ js-attacker). PowerShell:

## 1. Свіжий чекаут + накладання патчів
```powershell
cd C:\Users\lex\WebstormProjects
git clone --branch v20.5.0 https://github.com/juice-shop/juice-shop.git juice-shop-fixed
# накласти виправлення (копіюємо повні виправлені файли — надійніше за git apply на Windows):
Copy-Item -Recurse -Force C:\Users\lex\WebstormProjects\rgr-juiceshop-v13\fixes\patched\* .\juice-shop-fixed\
cd juice-shop-fixed
```
(Альтернатива: `git apply ..\rgr-juiceshop-v13\fixes\crypto-fixes.patch`)

## 2. Згенерувати НОВУ пару ключів (замість публічно відомої) — через Node, без openssl
```powershell
docker run --rm -v "C:\Users\lex\WebstormProjects\juice-shop-fixed\encryptionkeys:/keys" node:20-bookworm-slim node -e "const c=require('crypto');const k=c.generateKeyPairSync('rsa',{modulusLength:2048,privateKeyEncoding:{type:'pkcs8',format:'pem'},publicKeyEncoding:{type:'spki',format:'pem'}});const fs=require('fs');fs.writeFileSync('/keys/jwt.key',k.privateKey);fs.writeFileSync('/keys/jwt.pub',k.publicKey);console.log('keys ok')"
```

## 3. Зібрати образ (довго, ~10–20 хв)
```powershell
docker build -t juiceshop-fixed:v20.5.0 .
```

## 4. Замінити вразливий контейнер на виправлений (ім'я лишаємо juiceshop)
```powershell
docker rm -f juiceshop
docker run -d --name juiceshop --network jsnet juiceshop-fixed:v20.5.0
```

## 5. Повторити ТІ САМІ атаки проти виправленого (докази "після")
```powershell
docker run --rm --network jsnet -e EVDIR=evidence-after -v "C:\Users\lex\WebstormProjects\rgr-juiceshop-v13:/work" js-attacker bash /work/stand/run_all.sh
```
Очікувано: V2/V3/V5 → порожній користувач / 401; whoami?fields=password → без поля password;
вхід admin (scrypt) усе ще працює. Докази лягають у `artifacts\evidence-after\`.

Напиши «образ готовий» — я прочитаю evidence-after, зроблю таблицю до/після й допишу звіт.
