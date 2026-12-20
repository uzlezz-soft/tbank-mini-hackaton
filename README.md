Мы вайбклодинг мы всех пабедим

## Docker Compose

From the repository root, copy `.example.env` to `.env` if it does not already exist.
Set `POSTGRES_PASSWORD` to a random hex string and `JWT_SIGNING_KEY` to a separate
random Base64 key (`openssl rand -base64 32`) before starting. Never commit `.env`.

```sh
docker compose up --build -d
```

Open http://localhost:8080 (override `APP_PORT` in `.env`). ASP.NET Core serves
the built React app and `/weatherforecast`. The forecast uses generated sample data.
PostgreSQL is only exposed on the Compose network. The backend applies EF Core
migrations on startup. Accounts and sessions live in the `accounts` schema.

Run `docker compose down` to stop the stack. The named volume retains the database.
Postgres initialization variables only apply to an empty volume. Check for major
version upgrades before pulling a new `postgres:latest` image with existing data.

## Accounts API

Use JSON over HTTPS outside local development. Endpoints under `/api/auth`:

| Method | Path | Input | Success |
| --- | --- | --- | --- |
| POST | `/register` | `email`, `phoneNumber`, `name`, `password` | Token pair |
| POST | `/login` | `email`, `password` | New session and token pair |
| POST | `/refresh` | `refreshToken` | Replacement token pair |
| GET | `/me` | Bearer access token | Own `id`, `email`, `phoneNumber`, `name` |
| POST | `/logout` | Bearer access token | 204; immediately revokes this session |

Email is unique and case-insensitive. Use `+` and 8–15 digits for `phoneNumber`,
`Фамилия Имя` (e.g. `Иванов Иван`) for `name`, and 12–128 characters for `password`.
Contact details are self-reported, not verified. Invalid registration returns 400,
duplicate email 409, invalid credentials or tokens 401, and rate limiting 429.

Token responses contain `accessToken`, `accessExpiresAt`, `refreshToken` and
`refreshExpiresAt`. Send `Authorization: Bearer <accessToken>` for protected routes.
Refresh once at a time, replace both tokens after success and keep them out of logs.
Refresh tokens are single-use. Rotation does not extend the original session deadline.
An earlier access token remains valid until expiry or logout. Each authenticated
request checks the session in PostgreSQL. New endpoints require authentication by default.

Compose maps `JWT_ISSUER`, `JWT_AUDIENCE`, `JWT_SIGNING_KEY`, `JWT_ACCESS_MINUTES`
(1–60, default 15) and `JWT_REFRESH_DAYS` (1–365, default 30) to ASP.NET settings.
For `dotnet run` without Compose, export `Jwt__Issuer`, `Jwt__Audience`,
`Jwt__SigningKey`, `Jwt__AccessMinutes`, `Jwt__RefreshDays` and
`ConnectionStrings__DefaultConnection` pointing at a reachable PostgreSQL database.
The .NET process does not load `.env` directly.