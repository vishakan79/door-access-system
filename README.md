# Door Access: Employee Door Locking Access Management System

An admin console for managing which employees can open the office doors. An administrator keeps the employee records, assigns RFID cards and devices, and switches each employee between **Allowed** and **Not Allowed** at any time. Every door attempt is recorded in an access history.

The existing punch-in and punch-out system is not touched. This application only adds the door permission.

**Live demo**

| Part | URL |
|---|---|
| Frontend (Vercel) | https://door-access-tau.vercel.app |
| Backend API (Render) | https://door-access-api.onrender.com |

Sign in with `admin@company.com` / `admin123`. The backend runs on a free plan and sleeps when idle, so the first request after a break can take up to a minute.

## Use case

A company has employees, RFID cards and door readers. Today the admin has no single place to see who is allowed through which door, and changing someone's permission means touching several records.

This application gives the admin one screen for that:

1. Register an employee with an Employee ID, an RFID card, and the device (door reader) the card is used on.
2. Set the employee's access to **Allowed** or **Not Allowed**. The change applies immediately and can be changed again at any time.
3. Search and filter the employee list to find anyone quickly.
4. Review the access history to see who tried which door, when, and whether it was granted or denied.

## Features and how they work

| Feature | How it works |
|---|---|
| **Dashboard** | Shows total employees, allowed, not allowed and registered RFID cards, plus employees by department and the latest access attempts. The numbers come from one summary call and always match the database. |
| **Employee list** | Table with Employee ID, Name, Department, RFID, Device ID, Device Name and Access Status. Sortable and paged. |
| **Search and filters** | Search by employee name or Employee ID. Filter by department and by status (All, Allowed, Not allowed). Tab counts update with the filters. |
| **View, add, edit** | Details open in a side drawer. Add and edit use the same form. |
| **Form validation** | Every field is required. Employee ID, RFID and Device ID accept letters, numbers and dashes only. Messages appear next to the field and again from the server if a rule is broken. |
| **Duplicate prevention** | Employee ID and RFID must be unique. The form checks while you type ("This ID already belongs to ...", "Available"), and the database has unique constraints as the final guard. |
| **Allowed / Not Allowed** | A toggle on each employee card in **Access control**. Several employees can be changed together with the bulk selection. A success or error message confirms the result. |
| **Safe concurrent edits** | Each record has a version number. If two admins edit the same employee, the second save is rejected instead of silently overwriting. |
| **Access history** | Each attempt stores the employee, RFID, device, result (Granted or Denied), reason and time. Searchable and filterable by result. |
| **Admin-only sign in** | JWT login. Passwords are stored as BCrypt hashes. All employee, dashboard and history APIs need a valid token. |

## Technology

| Layer | Technology |
|---|---|
| Frontend | React 19, JavaScript, React Router, TanStack Query, React Hook Form with Zod, Webpack 5 and Babel |
| Backend | Java 21, Spring Boot, Spring Security with JWT, Spring Data JPA, Flyway, springdoc OpenAPI |
| Databases | H2 in-memory, MySQL, PostgreSQL (Neon) |
| Hosting | Vercel (frontend), Render with Docker (backend), Neon (database) |

## Project structure

```
door-access/
├── backend/
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/company/dooraccess/
│       │   ├── DoorAccessApplication.java
│       │   ├── config/        security, CORS, JWT and application settings
│       │   ├── controller/    REST endpoints (Auth, Employee, AccessLog, Dashboard)
│       │   ├── service/       business rules (validation, duplicates, access changes)
│       │   ├── repository/    database queries and search filters
│       │   ├── entity/        Employee, AccessLog, AdminUser, AccessStatus, AccessResult
│       │   ├── dto/           request and response objects
│       │   ├── mapper/        entity to response conversion
│       │   ├── exception/     error handling with clear messages
│       │   └── seed/          admin user and sample data on first start
│       └── resources/
│           ├── application.yml            shared settings
│           ├── application-h2.yml         in-memory database (default)
│           ├── application-mysql.yml      MySQL
│           ├── application-postgres.yml   Neon
│           └── db/migration/{h2,mysql,postgresql}/   table scripts per database
├── frontend/
│   ├── webpack.config.js, babel.config.js, vercel.json
│   ├── public/index.html
│   └── src/
│       ├── features/   landing, auth, dashboard, employees, access, history, settings
│       ├── components/ shared UI, layout and motion
│       ├── context/    sign-in state
│       ├── hooks/      reusable hooks
│       └── utils/      API client, formatting
└── docs/screenshots/   images used in this README
```

The backend is arranged by layer. A request goes controller, service, repository, database, and every method has a one-line comment that says what it does.

## Database

| Profile | Database | Use |
|---|---|---|
| `h2` (default) | In-memory | Laptop demo with no setup. Sample data is loaded on start. |
| `mysql` | MySQL | Laptop demo with a real database. |
| `postgres` | Neon PostgreSQL | Deployment. |

Tables are created by Flyway scripts when the backend starts. The `employees` table holds Employee ID, name, department, RFID number, device ID, device name and access status. Employee ID and RFID have unique constraints.

## Run on a laptop

Needs Java 21 and Node.js.

```bash
# Backend with the in-memory database: http://localhost:8080
cd door-access/backend
./mvnw spring-boot:run

# Frontend: http://localhost:5173
cd door-access/frontend
npm install
npm run dev
```

On Windows PowerShell use `.\mvnw spring-boot:run`.

**With MySQL**

```bash
cd door-access/backend
SPRING_PROFILES_ACTIVE=mysql DB_URL="jdbc:mysql://localhost:3306/door_access?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC" DB_USERNAME=root DB_PASSWORD=your_password ./mvnw spring-boot:run
```

In PowerShell set the same names with `$env:SPRING_PROFILES_ACTIVE="mysql"` and so on, then run `.\mvnw spring-boot:run`.

Sign in with `admin@company.com` / `admin123`.

## Deployment settings

| Where | Setting |
|---|---|
| Render (backend, root directory `door-access/backend`) | `SPRING_PROFILES_ACTIVE=postgres`, `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `APP_JWT_SECRET`, `APP_CORS_ALLOWED_ORIGINS` (the Vercel URL) |
| Vercel (frontend, root directory `door-access/frontend`) | `API_BASE_URL=https://door-access-api.onrender.com/api` |

## API

Base path `/api`. Everything except login needs `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/login` | Sign in, returns the token |
| GET | `/api/auth/me` | Signed-in admin |
| GET | `/api/dashboard/summary` | Dashboard numbers |
| GET | `/api/employees` | List with `search`, `department`, `status`, `page`, `size` |
| GET | `/api/employees/counts` | Allowed and not allowed counts |
| GET | `/api/employees/departments` | Department names |
| GET | `/api/employees/availability` | Check if an Employee ID or RFID is free |
| GET | `/api/employees/{id}` | One employee |
| POST | `/api/employees` | Add |
| PUT | `/api/employees/{id}` | Edit |
| PATCH | `/api/employees/{id}/access` | Allow or block one employee |
| PATCH | `/api/employees/access` | Allow or block several employees |
| GET | `/api/access-logs` | Access history with `search`, `result`, `page`, `size` |
| GET | `/api/access-logs/stats` | History totals |

Interactive documentation is at `/swagger-ui.html`, and the health check is `/actuator/health`.

## Screenshots

### Application

**Landing page**

![Landing page](door-access/docs/screenshots/app-01-landing.jpg)

**Admin sign in**

![Sign in](door-access/docs/screenshots/app-02-login.jpg)

**Dashboard: totals, access status, departments and recent attempts**

![Dashboard](door-access/docs/screenshots/app-03-dashboard.jpg)

**Employee list with Employee ID, Name, Department, RFID, Device and Access Status**

![Employees](door-access/docs/screenshots/app-04-employees.jpg)

**Search by name or Employee ID**

![Search](door-access/docs/screenshots/app-05-employee-search.jpg)

**Add employee with validation and duplicate check**

The Employee ID already belongs to another employee, so the form shows the error before saving. The RFID number is free and shows "Available".

![Duplicate check](door-access/docs/screenshots/app-06-duplicate-check.jpg)

**Access control: allow or block employees at any time**

![Access control](door-access/docs/screenshots/app-07-access-control.jpg)

**Access history**

![Access history](door-access/docs/screenshots/app-08-access-history.jpg)

**Account**

![Settings](door-access/docs/screenshots/app-09-settings.jpg)

### API testing with Postman

**Login returns a token**

![Login API](door-access/docs/screenshots/01-postman-login.png)

**Employee list**

![Employee list API](door-access/docs/screenshots/02-postman-employees.png)

**Access history**

![Access history API](door-access/docs/screenshots/03-postman-access-logs.png)

### Deployment and database

**Backend live on Render, connected to Neon, tables created by Flyway**

![Render backend live](door-access/docs/screenshots/04-render-backend-live.png)

**Frontend ready on Vercel**

![Vercel frontend](door-access/docs/screenshots/05-vercel-frontend-ready.png)

**Neon database active**

![Neon database](door-access/docs/screenshots/07-neon-database-active.png)

**MySQL database used for local development and testing (MySQL Workbench)**

![MySQL employees table](door-access/docs/screenshots/06-mysql-employees-table.png)
