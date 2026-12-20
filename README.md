Мы вайбклодинг мы всех пабедим

## Docker Compose

From the repository root, copy `.example.env` to `.env` if it does not already exist.
Set `POSTGRES_PASSWORD` to a random hex string and `JWT_SIGNING_KEY` to a separate
random Base64 key (`openssl rand -base64 32`) before starting. Never commit `.env`.

```sh
docker compose up --build -d
```

Open http://localhost:8080 (override `APP_PORT` in `.env`). ASP.NET Core serves
the built React app and falls back to `index.html` for client routes.
PostgreSQL is only exposed on the Compose network. The backend applies EF Core
migrations on startup. The `accounts`, `pets` and `donations` schemas are independent.

## Дай Лапу API

See [API.md](API.md) for request and response examples. A fresh database includes
two shelters, five pets with local photos, three donations and two expenses.
The opening balance is 2,000 ₽. No payments are processed.

The new Pets and Donations migrations require a fresh database. For a disposable
local stack, `docker compose down --volumes` deletes **all project data**, including
accounts. Then start Compose again.

Browse `/api/shelters`, `/api/pets` and `/api/report` without a login. Adoption
requests and simulated donations are public. To create, edit or delete pets or
record expenses, use a bearer token from the Accounts API below. Only the pet's
author can view contacts at `GET /api/adoption-requests/mine` or remove a request
with `DELETE /api/adoption-requests/{id}`. The public catalog shows only the count.

When creating EF migrations, specify `--context AccountsDb`, `--context PetsDb`
or `--context DonationsDb` and the corresponding module's migrations directory.

Demo photos from Unsplash: [Барсик](https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba),
[Лада](https://images.unsplash.com/photo-1552053831-71594a27632d),
[Рыжуля](https://images.unsplash.com/photo-1573865526739-10659fec78a5),
[Бим](https://images.unsplash.com/photo-1587300003388-59208cc962cb),
[Снежок](https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308).

Run `docker compose down` to stop the stack. The named volume retains the database.
Postgres initialization variables only apply to an empty volume. Check for major
version upgrades before pulling a new `postgres:latest` image with existing data.

## Telegram

Set `TELEGRAM_BOT_TOKEN` in the server's `.env` and recreate the backend container.
Leave it empty to disable the bot. Run only one polling instance per token.
In a private chat, `/start` subscribes to new pets, `/pets` lists the latest five,
and `/stop` deletes the subscription. Buttons open the pet on https://uzlezz.net
where visitors can apply with «Забрать домой». The bot stores chat IDs and notification
timestamps in PostgreSQL and never receives adoption contacts.

## Accounts API

Use JSON over HTTPS outside local development. Endpoints under `/api/auth`:

| Method | Path | Input | Success |
| --- | --- | --- | --- |
| POST | `/register` | `email`, `phoneNumber`, `name`, `password` | Token pair |
| POST | `/login` | `email`, `password` | New session and token pair |
| POST | `/refresh` | `refreshToken` | Replacement token pair |
| GET | `/me` | Bearer access token | Own `id`, `email`, `phoneNumber`, `name` |
| PUT | `/me` | Bearer token, `email`, `phoneNumber`, `name` | Updated profile |
| POST | `/password` | Bearer token, `currentPassword`, `newPassword` | 204, revokes other sessions |
| POST | `/logout` | Bearer access token | 204; immediately revokes this session |

Email is unique and case-insensitive. Use `+` and 8–15 digits for `phoneNumber`,
`Фамилия Имя` (e.g. `Иванов Иван`) for `name`, and 12–128 characters for `password`.
Contact details are self-reported, not verified. Invalid registration returns 400,
duplicate email 409, invalid credentials or tokens 401, and rate limiting 429.

Token responses contain `accessToken`, `accessExpiresAt`, `refreshToken` and
`refreshExpiresAt`. Send `Authorization: Bearer <accessToken>` for protected routes.
Refresh once at a time, replace both tokens after success and keep them out of logs.
Refresh tokens are single-use. Rotation does not extend the original session deadline.
An earlier access token remains valid until expiry, logout or session revocation. Each authenticated
request checks the session in PostgreSQL. New endpoints require authentication by default.

Compose maps `JWT_ISSUER`, `JWT_AUDIENCE`, `JWT_SIGNING_KEY`, `JWT_ACCESS_MINUTES`
(1–60, default 15) and `JWT_REFRESH_DAYS` (1–365, default 30) to ASP.NET settings.
For `dotnet run` without Compose, export `Jwt__Issuer`, `Jwt__Audience`,
`Jwt__SigningKey`, `Jwt__AccessMinutes`, `Jwt__RefreshDays` and
`ConnectionStrings__DefaultConnection` pointing at a reachable PostgreSQL database.
The .NET process does not load `.env` directly.
