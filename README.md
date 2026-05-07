# FocusHub

FocusHub is a real-time collaborative study platform built with Spring Boot and Next.js. This repository contains:

- `backend/`: Spring Boot API, WebSocket gateway, JWT auth, rooms, chat, presence, analytics
- `frontend/`: Next.js app router UI with Tailwind, Zustand, and Socket.IO client abstractions
- `docker-compose.yml`: local development stack for PostgreSQL, Redis, backend, and frontend
- deployment configs for Render and Vercel

## Spring Boot architecture

The backend now follows a layered MCSR-style structure:

- `controller/`: REST and WebSocket controllers
- `service/`: business logic
- `repository/`: JPA data access
- `model/`: persistence entities and enums
- `dto/`: request and response contracts
- `config/`: Spring Security and WebSocket configuration
- `security/`: JWT/authentication helpers

## MVP included

- JWT authentication with refresh-token flow scaffolding
- Public/private study rooms
- Room membership and presence tracking
- Real-time room chat and shared Pomodoro timer events
- Productivity analytics endpoints
- Responsive landing page, dashboard, room view, analytics, auth screens

## Local development

1. Start infrastructure:

```bash
    docker compose up postgres redis
```

2. Start backend from `backend/`

```bash
mvn spring-boot:run
```

By default, the backend uses an in-memory H2 database so it can boot without PostgreSQL.
To run with PostgreSQL instead, use the `postgres` profile or the values from `backend/.env.example`.

```bash
mvn spring-boot:run -Dspring-boot.run.profiles=postgres
```

If PostgreSQL authentication fails, your local Docker volume was likely initialized with older credentials.
Reset the local database volume and start clean:

```bash
docker compose down -v
docker compose up -d postgres redis
```

3. Start frontend from `frontend/`

```bash
npm install
npm run dev
```

## Deployment

- Frontend: Vercel
- Backend + PostgreSQL + Redis: Render

Deployment config files are included in:

- `frontend/vercel.json`
- `render.yaml`
