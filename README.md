# MediStock
### Medical Store Stock and Expiry Tracker

A web-based pharmacy inventory and billing application built with React, Spring Boot and PostgreSQL. MediStock helps pharmacists manage medicines and batches, monitor expiry dates, maintain stock levels and process sales while ensuring that medicines are sold using the **First Expiry, First Out (FEFO)** approach.

## Features

- **Pharmacist authentication:** Register and log in securely.
- **Medicine management:** Add, view, search, update and delete medicine records.
- **Batch management:** Record batch numbers, expiry dates, quantities, purchase prices and suppliers.
- **Stock-in:** Add newly received medicine batches.
- **FEFO billing:** Deduct stock from the earliest-expiring eligible batches first.
- **Expiry monitoring:** View batches expiring within 30, 60 and 90 days, and view expired batches separately.
- **Low-stock monitoring:** Identify medicines whose available stock is below their configured threshold.
- **Medicine search:** Search by medicine name and view available stock.
- **Sales summary:** View daily sales totals and individual sale invoices.

## Technology Stack

| Area | Technology |
|---|---|
| Frontend | React 19, Vite 8 |
| UI | Material UI |
| HTTP requests | Axios |
| Backend | Java 21, Spring Boot 3.5.16 |
| Database | PostgreSQL |
| ORM | Spring Data JPA / Hibernate |
| Database migrations | Flyway |
| Authentication | Spring Security, JWT |
| Password hashing | BCrypt |
| Backend tests | JUnit, Mockito, Spring Boot Test |

## Project Structure

```text
MediStock/
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/medistock/backend/
│   │   │   └── resources/
│   │   │       ├── db/migration/
│   │   │       └── application.properties
│   │   └── test/
│   ├── .env.example
│   └── pom.xml
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── services/
│   │   └── assets/
│   ├── .env.example
│   └── package.json
│
└── README.md
```

## Prerequisites

Install the following before running the application:

- Java 21
- PostgreSQL
- Node.js 20.19+ or 22.12+
- npm

The project includes the Maven Wrapper, so a separate Maven installation is not required.

## Installation and Setup

### 1. Clone the repository

```powershell
git clone <repository-url>
cd MediStock
```

### 2. Set up the database

1. Start your PostgreSQL server.
2. Open pgAdmin or a PostgreSQL query tool.
3. Create a database named `medistock`.

```sql
CREATE DATABASE medistock;
```

The application uses Flyway migrations to create and update the required tables automatically when the backend starts.

### 3. Configure and run the backend

Open a PowerShell terminal in the project root.

Set the database configuration and application secrets as environment variables:

```powershell
$env:DB_URL = "jdbc:postgresql://localhost:5432/medistock"
$env:DB_USERNAME = "postgres"

$securePassword = Read-Host "PostgreSQL password" -AsSecureString
$env:DB_PASSWORD = [System.Net.NetworkCredential]::new("", $securePassword).Password

$bytes = New-Object byte[] 48
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
$env:JWT_SECRET = [Convert]::ToBase64String($bytes)
$rng.Dispose()
$env:DEMO_ACCOUNT_PASSWORD = "MediStockDemo@2026"
```

These variables are required by the backend. The generated JWT secret is suitable for local development. Keep your actual database password and secret private.

The `backend/.env.example` file documents the required variables. Spring Boot does not automatically load `.env` files, so set the variables in the environment before starting the backend.

Run the backend:

```powershell
cd .\backend
.\mvnw.cmd spring-boot:run
```

The backend runs at:

`http://localhost:8081`

Flyway applies pending database migrations automatically.

### 4. Configure and run the frontend

Open a **separate PowerShell terminal**:

```powershell
cd D:\MediStock\frontend
```

Create the local environment file:

```powershell
Copy-Item .env.example .env
```

Install dependencies:

```powershell
npm ci
```

Start the frontend:

```powershell
npm run dev
```

Open the local URL displayed by Vite, usually:

`http://localhost:5173`

The frontend environment file contains the backend API base URL:

```env
VITE_API_BASE_URL=http://localhost:8081/api
```


## Test Account and First-Time Setup

MediStock currently supports one user role: **PHARMACIST**.

A demo pharmacist account is created automatically when the backend starts for the first time, provided `DEMO_ACCOUNT_PASSWORD` is configured.

**Demo login credentials:**

| Field | Value |
|---|---|
| Username | `demo_pharmacist` |
| Password | `MediStockDemo@2026` |
| Role | `PHARMACIST` |

To enable demo account creation, set the `DEMO_ACCOUNT_PASSWORD` environment variable to the password above before starting the backend.

The initializer creates the account only if it does not already exist. It does not overwrite existing account credentials.

Users can also create their own pharmacist account using the **Register** option.

The database schema is created automatically using Flyway migrations. The reviewer can add medicines, suppliers and batches through the application to explore the inventory and billing workflows.

Passwords are securely stored as BCrypt hashes. The application uses JWT authentication for protected API requests.

## API Overview

Base URL:

`http://localhost:8081/api`

All endpoints require a valid JWT bearer token except the registration and login endpoints.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a pharmacist |
| POST | `/auth/login` | Authenticate a pharmacist |
| POST | `/medicines` | Add a medicine |
| GET | `/medicines` | List medicines and stock |
| GET | `/medicines/search?name=` | Search medicines |
| PUT | `/medicines/{id}` | Update a medicine |
| DELETE | `/medicines/{id}` | Delete a medicine |
| GET | `/medicines/low-stock` | View low-stock medicines |
| POST | `/batches` | Add a batch / stock-in |
| GET | `/batches` | List batches |
| GET | `/batches/expiring?days=30` | View batches expiring within the specified days |
| GET | `/batches/expired` | View expired batches |
| POST | `/suppliers` | Add a supplier |
| GET | `/suppliers` | List suppliers |
| POST | `/sales` | Create a sale |
| GET | `/sales/summary/daily` | View daily sales summary |
| GET | `/sales/{id}` | Retrieve a sale invoice |

For protected endpoints, include the token in the request header:

```http
Authorization: Bearer <JWT_TOKEN>
```

## Database Design

The database contains six main tables:

| Table | Purpose |
|---|---|
| `users` | Pharmacist account details and roles |
| `medicines` | Medicine name, manufacturer, unit, unit price and low-stock threshold |
| `suppliers` | Supplier details |
| `batches` | Medicine batch number, expiry date, quantity, purchase price and supplier reference |
| `sales` | Sale records, pharmacist reference and total amount |
| `sale_items` | Individual items sold, quantities, prices and batch references |

### Relationships

- One medicine can have multiple batches.
- One supplier can be associated with multiple batches.
- One pharmacist can create multiple sales.
- One sale can contain multiple sale items.
- One batch can be referenced by multiple sale items.

### Database Migrations

Flyway migration scripts are stored in:

`backend/src/main/resources/db/migration/`

The scripts create the database tables and their relationships in sequence. Hibernate schema auto-generation is disabled so that Flyway manages the schema.

## Important Business Logic

### First Expiry, First Out (FEFO)

When a pharmacist creates a sale:

1. The backend retrieves eligible batches for the requested medicine.
2. Expired batches and batches with zero available quantity are excluded.
3. Eligible batches are ordered by expiry date, earliest first.
4. The requested quantity is deducted across batches in that order.
5. The sale and its sale items are saved together.

The sale operation uses a database transaction and row-level locking to help prevent concurrent sales from deducting the same stock.

If sufficient valid stock is unavailable, the sale is rejected without completing the stock deduction.

### Expiry and Low-Stock Monitoring

- Expiring batches can be filtered by 30, 60 or 90 days.
- Expired batches are displayed separately.
- Low-stock medicines are identified using their configured threshold.

## Design Decisions and Assumptions

- The application is designed around the pharmacist workflow.
- Registration creates a pharmacist account.
- Passwords are hashed using BCrypt.
- JWT authentication is used for protected API requests.
- Expired batches cannot be used for billing.
- FEFO is applied across eligible batches, not just within a single batch.
- A sale containing duplicate medicine lines is rejected.
- Monetary values use `BigDecimal` to avoid floating-point precision issues.
- Expiry dates are represented using `LocalDate`.
- Database changes are managed through versioned Flyway migrations.

## Running Tests and Build Checks

### Backend tests

The backend uses JUnit 5 and Mockito for automated testing. Mockito is used to mock repository dependencies and verify sales service logic, including FEFO stock deduction and rejection of invalid sales.

Set the backend environment variables as described in the backend setup section, then run:

```powershell
cd backend
.\mvnw.cmd clean test

### Frontend lint

```powershell
cd frontend
npm run lint
```

### Frontend production build

```powershell
npm run build
```

### Verification results

The following checks were completed during development:

- Backend: 4 tests passed, 0 failures and 0 errors.
- Frontend ESLint: Passed with no errors.
- Frontend production build: Successful.

The production build currently reports a bundle-size advisory warning. The application build still completes successfully.

## Future Improvements

- Add more comprehensive integration and frontend automated tests.
- Introduce pagination and sorting for larger inventories.
- Improve API request and response consistency using DTOs.
- Add role-based access for additional user types.
- Add reporting exports.
- Optimize frontend bundle size through code splitting.
- Add Docker-based deployment configuration.

## AI Tool Usage Declaration

AI assistants, including ChatGPT, were used during the development of this project for:

- Understanding Spring Boot, Java, React, and PostgreSQL concepts.
- Guidance on project structure, implementation approaches, and debugging.
- Assistance with identifying and resolving errors.
- Reviewing code, improving documentation, and preparing test cases.

All implementation decisions and changes were reviewed and tested by the developer. The developer is responsible for understanding the project functionality, business logic, and code submitted.
---

**MediStock | Medical Store Stock and Expiry Tracker**