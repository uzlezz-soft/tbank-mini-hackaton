Мы вайбклодинг мы всех пабедим

## Docker Compose

From the repository root, copy `.example.env` to `.env` if it does not already exist.
Set `POSTGRES_PASSWORD` to a random hex string before starting. Never commit `.env`.

```sh
docker compose up --build -d
```

Open http://localhost:8080 (override `APP_PORT` in `.env`). ASP.NET Core serves
the built React app and `/weatherforecast`. The forecast uses generated sample data.
PostgreSQL is only exposed on the Compose network. The backend receives its
connection string as `ConnectionStrings__DefaultConnection` for future database access.

Run `docker compose down` to stop the stack. The named volume retains the database.
Postgres initialization variables only apply to an empty volume. Check for major
version upgrades before pulling a new `postgres:latest` image with existing data.