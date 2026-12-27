# proiect_1

Go + Postgres backend, React + Vite frontend.

## Requirements

- Docker
- Go
- Bun
- make (optional)

## Backend

```sh
cd backend
make up     # or: docker compose up -d --build
```

The container fills an empty database with generated data on startup and skips this if data already exists.
When running without Docker, use `make seed` (or `go run ./cmd/seed`).

The API runs on http://localhost:8080.

## Frontend

```sh
cd frontend
bun install
bun dev
```

The app opens on http://localhost:5173. Requests to `/api` are proxied to the backend.
