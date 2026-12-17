# Door Access: Employee Door Locking Access Management System

Admin console to manage employees, RFID cards and door access (Allowed / Not Allowed).

- `backend/`  Spring Boot (Java 21): `controller`, `service`, `repository`, `entity`, `dto`, `mapper`, `exception`, `config`
- `frontend/` React with JavaScript (Webpack)

## Run on a laptop

```bash
# Backend (in-memory H2 database with sample data): http://localhost:8080
cd door-access/backend
./mvnw spring-boot:run

# Frontend: http://localhost:5173
cd door-access/frontend
npm install
npm run dev
```

Sign in: `admin@company.com` / `admin123`

MySQL: start the backend with `SPRING_PROFILES_ACTIVE=mysql` and set `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`.

## Live deployment

| Part | Service | URL |
|---|---|---|
| Frontend | Vercel | https://door-access-tau.vercel.app |
| Backend | Render (Docker) | https://door-access-api.onrender.com |
| Database | Neon (PostgreSQL) | `SPRING_PROFILES_ACTIVE=postgres` |

The Render free plan sleeps after 15 minutes without traffic, so the first request can take about 50 seconds.

| Profile | Database | Use |
|---|---|---|
| `h2` (default) | In-memory | Laptop demo, no setup |
| `mysql` | MySQL | Laptop demo with a real database |
| `postgres` | Neon | Deployment |

Tables are created by Flyway migrations (`db/migration/{h2,mysql,postgresql}`) when the backend starts.

## Screenshots

**Login API returns a token (Postman)**

![Login API](door-access/docs/screenshots/01-postman-login.png)

**Employee list API (Postman)**

![Employee list API](door-access/docs/screenshots/02-postman-employees.png)

**Access history API (Postman)**

![Access history API](door-access/docs/screenshots/03-postman-access-logs.png)

**Backend live on Render, connected to Neon, migrations applied**

![Render backend live](door-access/docs/screenshots/04-render-backend-live.png)

**Frontend ready on Vercel**

![Vercel frontend](door-access/docs/screenshots/05-vercel-frontend-ready.png)

**`employees` table in MySQL**

![MySQL employees table](door-access/docs/screenshots/06-mysql-employees-table.png)

**Neon database `door-access` active (PostgreSQL, used in deployment)**

![Neon database](door-access/docs/screenshots/07-neon-database-active.png)
