# Door Access: Employee Door Locking Access Management System

- `backend/`  Spring Boot (Java 21): `controller`, `service`, `repository`, `entity`, `dto`, `mapper`, `exception`, `config`
- `frontend/` React with JavaScript (Webpack)

## Run

```bash
# Backend (in-memory database with sample data): http://localhost:8080
cd backend
./mvnw spring-boot:run

# Frontend: http://localhost:5173
cd frontend
npm install
npm run dev
```

Sign in: `admin@company.com` / `admin123`

MySQL: start the backend with `SPRING_PROFILES_ACTIVE=mysql` and set `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`.
