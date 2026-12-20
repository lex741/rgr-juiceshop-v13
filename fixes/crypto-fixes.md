# Патчі виправлень (Етап 4)

Усі зміни — у власному чекауті v20.5.0 (гілка `fixes`), окремий коміт на кожну вразливість.
Нумерація рядків — для v20.5.0 (commit ab1f993); перевіряти `grep -n` перед правкою.

## P1 — V1: bcrypt замість MD5
`lib/insecurity.ts:41` — додати:
```ts
import * as bcrypt from 'bcryptjs'
export const hashPassword = (pw: string) => bcrypt.hashSync(pw, 12)
export const comparePassword = (pw: string, h: string) => bcrypt.compareSync(pw, h)
```
`models/user.ts:73` — `security.hash(clearTextPassword)` → `security.hashPassword(clearTextPassword)`.
`routes/login.ts:34` — прибрати SQL-порівняння `password = '<md5>'`; вибрати користувача за email,
звірити `comparePassword(req.body.password, user.password)`.
Побічне: сідовані md5-паролі стануть невалідні → пересідити БД або перехешувати при вході.

## P2 — V2: приватний ключ із коду геть
`lib/insecurity.ts:21`:
```ts
const privateKey = process.env.JWT_PRIVATE_KEY ?? fs.readFileSync('encryptionkeys/jwt.key','utf8')
```
Згенерувати НОВУ пару; `jwt.key` у .gitignore; `encryptionkeys/jwt.pub` оновити.

## P3 — V3: білий список алгоритмів
`lib/insecurity.ts:189`:
```ts
jwt.verify(token, publicKey, { algorithms: ['RS256'] }, (err, decoded) => { /*...*/ })
```
`:55` — прибрати/обмежити `jws.verify`, не допускати alg:none.

## P4 — V4: цілісність купона
`lib/insecurity.ts:97` — замість z85(plaintext) видавати випадковий код, збережений у БД,
або HMAC-підписаний купон; перевіряти підпис у `discountFromCoupon`.

## P5 — V5: deluxe з БД + окремий секрет
`lib/insecurity.ts:150` — HMAC-ключ із env-секрету (не privateKey); `isDeluxe` звіряти з БД (факт оплати).

## P6 — V6: HMAC-ключ із env
`lib/insecurity.ts:42` — `crypto.createHmac('sha256', process.env.HMAC_KEY)`.

## Збірка та регресія
```
docker build -t juiceshop-fixed:v20.5.0 .
docker rm -f juiceshop
docker run -d --name juiceshop-fixed --network jsnet -e JWT_PRIVATE_KEY="$(cat newkey.pem)" juiceshop-fixed:v20.5.0
# ті самі експлойти V1–V5 → мають відхилятися (401/помилка); semgrep+gitleaks повторно → чисто
```
