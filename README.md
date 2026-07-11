# 🎭 Playwright + TypeScript + MySQL Database Automation Framework

> An end-to-end **Senior SDET Masterclass Framework** demonstrating how to connect **Playwright** (Node.js/TypeScript) to a local **MySQL Workbench/Server** database, perform CRUD operations, execute complex SQL queries, validate relational integrity, and test transactions — all **without browser UI automation**.

---

## 📖 Table of Contents

1. [📌 Project Objectives](#-project-objectives)
2. [📁 Project Structure](#-project-structure)
3. [⚙️ Prerequisites](#️-prerequisites)
4. [🚀 Setup & Installation](#-setup--installation)
5. [🗄️ Database Setup (Step-by-Step)](#️-database-setup-step-by-step)
6. [🔗 Understanding Foreign Keys & Relationships](#-understanding-foreign-keys--relationships)
7. [🧪 Running Playwright Database Tests](#-running-playwright-database-tests)
8. [🔍 Inspecting the Database in MySQL Workbench](#-inspecting-the-database-in-mysql-workbench)
9. [🏛️ Key Relational Database Concepts](#️-key-relational-database-concepts)
10. [🛡️ Best Practices Implemented](#️-best-practices-implemented)
11. [🧯 Troubleshooting](#-troubleshooting)
12. [👤 Author](#-author)

---

## 📌 Project Objectives

| # | Objective | Description |
|---|-----------|--------------|
| 1️⃣ | **Database Connectivity** | Connect Playwright automated tests to MySQL using `mysql2/promise` |
| 2️⃣ | **Connection Pooling** | Implement robust, production-grade connection pooling with auto-reconnect and cleanup |
| 3️⃣ | **Automated DB Validation** | Assert record integrity, CRUD persistence, and SQL query outputs using Playwright `expect()` |
| 4️⃣ | **Relational Schema Mastery** | Understand and validate **Primary Keys**, **Foreign Keys**, **Unique Constraints**, and **Indexes** |
| 5️⃣ | **Advanced SQL Verification** | Verify `SELECT` clauses, `JOIN` types (`INNER`, `LEFT`, `RIGHT`, `FULL`), and **Transactions** (`COMMIT`, `ROLLBACK`, `SAVEPOINT`) |

---

## 📁 Project Structure

```
playwright-mysql-demo/
│
├── database/
│   ├── db.ts                 # Singleton DatabaseManager with MySQL Connection Pool
│   └── queries.ts            # Reusable CRUD & Parameterized Query Utilities
│
├── sql/
│   ├── schema.sql            # DDL scripts: Creates database & 5 relational tables
│   └── sampleData.sql        # DML scripts: 10 Depts, 20 Customers, 50 Employees, 20 Products, 100 Orders
│
├── tests/
│   ├── connection.spec.ts    # STEP 7: Basic MySQL connection & SELECT 1 validation
│   ├── crud.spec.ts          # STEP 8: End-to-End INSERT, SELECT, UPDATE, DELETE verification
│   ├── select.spec.ts        # STEP 9: 14 SELECT clauses & aggregate functions (COUNT, SUM, AVG, MIN, MAX)
│   ├── joins.spec.ts         # STEP 10: INNER, LEFT, RIGHT, and FULL OUTER JOIN assertions
│   └── transactions.spec.ts  # STEP 11: Transaction control (COMMIT, ROLLBACK, SAVEPOINT)
│
├── SQL_INTERVIEW_QUERIES.md  # BONUS: 50 Executable SQL Interview Questions & Solutions
├── .env.example              # Example environment configuration template
├── .env                      # Local MySQL connection variables
├── playwright.config.ts      # Playwright test runner configuration (Sequential API/DB testing)
├── tsconfig.json             # TypeScript compiler settings
└── package.json              # Project dependencies & npm scripts
```

---

## ⚙️ Prerequisites

Make sure the following are installed before you begin:

- ✅ **Node.js** `v18+` — [Download here](https://nodejs.org/)
- ✅ **MySQL Server** `v8.0+` — running locally on `localhost:3306`
- ✅ **MySQL Workbench** (GUI client for inspecting the DB) — [Download here](https://dev.mysql.com/downloads/workbench/)
- ✅ **npm** (comes bundled with Node.js)

Verify installations:
```bash
node -v
npm -v
mysql --version
```

---

## 🚀 Setup & Installation

### Step 1 — Clone / Open the Project
```bash
cd playwright-mysql-demo
```

### Step 2 — Install Node.js Dependencies
```bash
npm install
```
This installs `@playwright/test`, `mysql2`, `dotenv`, and TypeScript tooling.

### Step 3 — Configure Environment Variables (`.env`)
Copy the example file:
```bash
cp .env.example .env
```
Then edit `.env` with your **local MySQL Workbench credentials**:
```ini
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=YOUR_PASSWORD
DB_NAME=playwright_demo
DB_CONNECTION_LIMIT=10
```

> 💡 **Tip:** Never commit your real `.env` file to version control — only commit `.env.example`.

---

## 🔌 MySQL Connection Commands (Playwright + TypeScript)

If you're coming from **Selenium**, you're used to commands like `driver.get()`, `WebDriverManager.chromedriver().setup()`, or `driver.quit()`. In **Playwright + MySQL**, the equivalent lifecycle is handled through the `mysql2/promise` package. Below is the full command reference — from installing the driver to closing the pool.

### 🆚 Selenium vs Playwright-MySQL — Conceptual Mapping

| Selenium (Browser) | Playwright-MySQL (Database) | Purpose |
|---------------------|------------------------------|---------|
| `WebDriverManager.chromedriver().setup()` | `npm install mysql2` | Install the driver |
| `new ChromeDriver()` / `driver.build()` | `mysql.createPool({...})` | Initialize the connection/session |
| `driver.get(url)` | `pool.query(sql, params)` | Perform an action (navigate vs. query) |
| `driver.findElement()` | `connection.execute(sql, params)` | Fetch specific data |
| `driver.manage().timeouts()` | `connectionLimit`, `waitForConnections` | Configure session behavior |
| `driver.quit()` | `pool.end()` | Close the session/connection cleanly |

---

### 1️⃣ Install the MySQL Driver
```bash
npm install mysql2
npm install --save-dev @types/node dotenv
```

### 2️⃣ Import the Package (in `database/db.ts`)
```typescript
import mysql, { Pool, PoolConnection } from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();
```

### 3️⃣ Create a Connection Pool (equivalent to `driver.build()`)
```typescript
const pool: Pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 10,
  waitForConnections: true,
  queueLimit: 0,
});
```

### 4️⃣ Test the Connection (equivalent to a Selenium "smoke test")
```typescript
async function testConnection() {
  const connection = await pool.getConnection();
  console.log('✅ MySQL connected successfully!');
  connection.release();
}
```

### 5️⃣ Get a Single Connection from the Pool
```typescript
const connection: PoolConnection = await pool.getConnection();
```

### 6️⃣ Run a Simple Query — `pool.query()`
```typescript
const [rows] = await pool.query('SELECT * FROM Customers');
console.log(rows);
```

### 7️⃣ Run a Parameterized Query — `pool.execute()` (prevents SQL Injection)
```typescript
const [rows] = await pool.execute(
  'SELECT * FROM Customers WHERE city = ?',
  ['Chennai']
);
```

### 8️⃣ Insert a Record
```typescript
const [result] = await pool.execute(
  'INSERT INTO Customers (first_name, last_name, email, phone, city, country) VALUES (?, ?, ?, ?, ?, ?)',
  ['Ravi', 'Kumar', 'ravi.kumar@example.com', '9876543210', 'Chennai', 'India']
);
console.log('Inserted ID:', (result as any).insertId);
```

### 9️⃣ Update a Record
```typescript
await pool.execute(
  'UPDATE Customers SET city = ?, phone = ? WHERE customer_id = ?',
  ['Bangalore', '9998887777', 1]
);
```

### 🔟 Delete a Record
```typescript
await pool.execute('DELETE FROM Customers WHERE customer_id = ?', [1]);
```

### 1️⃣1️⃣ Start a Transaction (`COMMIT` / `ROLLBACK`)
```typescript
const connection = await pool.getConnection();
try {
  await connection.beginTransaction();

  await connection.execute('UPDATE Products SET stock_qty = stock_qty - 1 WHERE product_id = ?', [1]);
  await connection.execute('INSERT INTO Orders (customer_id, product_id, quantity, total_amount) VALUES (?, ?, ?, ?)', [1, 1, 1, 499.99]);

  await connection.commit();       // ✅ Save changes
} catch (error) {
  await connection.rollback();     // ↩️ Undo changes on failure
  throw error;
} finally {
  connection.release();
}
```

### 1️⃣2️⃣ Use a Savepoint (Partial Rollback)
```typescript
await connection.beginTransaction();
await connection.query('SAVEPOINT before_update');
// ...perform risky operation...
await connection.query('ROLLBACK TO SAVEPOINT before_update');
```

### 1️⃣3️⃣ Release a Connection Back to the Pool
```typescript
connection.release();
```

### 1️⃣4️⃣ Close the Pool (equivalent to `driver.quit()`)
```typescript
await pool.end();
console.log('🔌 MySQL connection pool closed.');
```

---

### 🧬 Full Example — Using Commands Inside a Playwright Test
```typescript
import { test, expect } from '@playwright/test';
import { pool } from '../database/db';

test.describe('MySQL Connection Suite', () => {

  test('should connect to MySQL and run SELECT 1', async () => {
    const [rows]: any = await pool.query('SELECT 1 AS result');
    expect(rows[0].result).toBe(1);
  });

  test.afterAll(async () => {
    await pool.end();   // 🔌 Clean teardown — like driver.quit()
  });

});
```

---

## 🗄️ Database Setup (Step-by-Step)

You can set up the database in **two ways**: an automated one-command script, or a fully manual walkthrough (recommended if you want to *learn* what's happening under the hood).

### 🅰️ Option A — Automated One-Command Setup (Recommended)
```bash
npm run db:setup
```
This single command executes `schema.sql` (creates DB + tables) and `sampleData.sql` (inserts sample records) against your local MySQL server.

---

### 🅱️ Option B — Manual Setup via MySQL Workbench

#### 🔌 Step 1: Connect to Your Local MySQL Server
1. Open **MySQL Workbench**.
2. Click **`+`** next to *MySQL Connections* to create a new connection (or use an existing one).
3. Enter connection details:
   - **Connection Name:** `Local MySQL`
   - **Hostname:** `127.0.0.1`
   - **Port:** `3306`
   - **Username:** `root`
4. Click **Test Connection**, enter your password, and confirm you see ✅ *"Successfully made the MySQL connection"*.
5. Double-click the connection tile to open a new SQL editor session.

#### 🏗️ Step 2: Create the Database
Run the following in a new query tab (`Ctrl + T`):
```sql
CREATE DATABASE IF NOT EXISTS playwright_demo;
USE playwright_demo;
```

#### 🧱 Step 3: Create the Tables (DDL)
Open `sql/schema.sql` in Workbench and execute it (`Ctrl+Shift+Enter`), or run the statements manually. Example of how tables are structured with **Primary Keys** and **Foreign Keys**:

```sql
-- Parent table: Departments
CREATE TABLE Departments (
    department_id   INT AUTO_INCREMENT PRIMARY KEY,
    department_name VARCHAR(100) NOT NULL,
    location        VARCHAR(100)
);

-- Child table: Employees (references Departments)
CREATE TABLE Employees (
    employee_id    INT AUTO_INCREMENT PRIMARY KEY,
    first_name     VARCHAR(50) NOT NULL,
    last_name      VARCHAR(50) NOT NULL,
    email          VARCHAR(100) UNIQUE NOT NULL,
    salary         DECIMAL(10,2),
    department_id  INT,
    CONSTRAINT fk_employee_department
        FOREIGN KEY (department_id)
        REFERENCES Departments(department_id)
        ON DELETE SET NULL
        ON UPDATE CASCADE
);

-- Customers table
CREATE TABLE Customers (
    customer_id INT AUTO_INCREMENT PRIMARY KEY,
    first_name  VARCHAR(50) NOT NULL,
    last_name   VARCHAR(50) NOT NULL,
    email       VARCHAR(100) UNIQUE NOT NULL,
    phone       VARCHAR(20),
    city        VARCHAR(50),
    country     VARCHAR(50)
);

-- Products table
CREATE TABLE Products (
    product_id   INT AUTO_INCREMENT PRIMARY KEY,
    product_name VARCHAR(100) NOT NULL,
    price        DECIMAL(10,2) NOT NULL,
    stock_qty    INT DEFAULT 0
);

-- Orders table (references Customers AND Products — Composite relationship)
CREATE TABLE Orders (
    order_id      INT AUTO_INCREMENT PRIMARY KEY,
    customer_id   INT NOT NULL,
    product_id    INT NOT NULL,
    quantity      INT NOT NULL,
    total_amount  DECIMAL(10,2) NOT NULL,
    order_date    DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_order_customer
        FOREIGN KEY (customer_id) REFERENCES Customers(customer_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_order_product
        FOREIGN KEY (product_id) REFERENCES Products(product_id)
        ON DELETE RESTRICT
);
```

📌 **What just happened?**
- `Departments` and `Customers` and `Products` are **parent tables** — they have no foreign key dependencies.
- `Employees` has a **Foreign Key** (`department_id`) pointing to `Departments.department_id`.
- `Orders` has **two Foreign Keys** pointing to `Customers` and `Products` — this is what makes it a true relational join table.

#### 🌱 Step 4: Insert Sample Data (DML)
Open `sql/sampleData.sql` in Workbench and execute it. This populates:
- **10 Departments**
- **20 Customers**
- **50 Employees**
- **20 Products**
- **100 Orders**

Example of an `INSERT` statement (this is what's happening inside `sampleData.sql`):
```sql
-- Insert a Department
INSERT INTO Departments (department_name, location)
VALUES ('Engineering', 'Bangalore');

-- Insert a Customer
INSERT INTO Customers (first_name, last_name, email, phone, city, country)
VALUES ('Ravi', 'Kumar', 'ravi.kumar@example.com', '9876543210', 'Chennai', 'India');

-- Insert an Employee linked to a Department (Foreign Key in action)
INSERT INTO Employees (first_name, last_name, email, salary, department_id)
VALUES ('Anita', 'Sharma', 'anita.sharma@example.com', 65000.00, 1);

-- Insert an Order linked to a Customer and a Product
INSERT INTO Orders (customer_id, product_id, quantity, total_amount)
VALUES (1, 1, 2, 999.98);
```

> ⚠️ **Foreign Key Rule:** You **must** insert parent records (`Departments`, `Customers`, `Products`) *before* inserting child records (`Employees`, `Orders`) that reference them — otherwise MySQL throws a `Cannot add or update a child row` error.

#### ✅ Step 5: Verify the Setup
```sql
USE playwright_demo;
SHOW TABLES;
SELECT COUNT(*) FROM Departments;   -- Expect 10
SELECT COUNT(*) FROM Customers;     -- Expect 20
SELECT COUNT(*) FROM Employees;     -- Expect 50
SELECT COUNT(*) FROM Products;      -- Expect 20
SELECT COUNT(*) FROM Orders;        -- Expect 100
```

---

## 🔗 Understanding Foreign Keys & Relationships

| Child Table | Foreign Key Column | References | On Delete |
|-------------|--------------------|-----------|-----------|
| `Employees` | `department_id`    | `Departments.department_id` | `SET NULL` |
| `Orders`    | `customer_id`      | `Customers.customer_id`     | `CASCADE`  |
| `Orders`    | `product_id`       | `Products.product_id`       | `RESTRICT` |

### How to Add a Foreign Key to an Existing Table
If a table already exists and you need to add a relationship afterward:
```sql
ALTER TABLE Employees
ADD CONSTRAINT fk_employee_department
FOREIGN KEY (department_id) REFERENCES Departments(department_id);
```

### How to Verify Foreign Keys Exist
```sql
SELECT
    TABLE_NAME, COLUMN_NAME, CONSTRAINT_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = 'playwright_demo'
AND REFERENCED_TABLE_NAME IS NOT NULL;
```

---

## 🧪 Running Playwright Database Tests

### ▶️ Run All Database Tests
```bash
npm test
```

### 🎯 Run Specific Test Suites
```bash
# STEP 7 — Verify MySQL Connection
npm run test:connection

# STEP 8 — Verify CRUD Operations
npm run test:crud

# STEP 9 — Verify SELECT Queries & Aggregates
npm run test:select

# STEP 10 — Verify SQL JOINs
npm run test:joins

# STEP 11 — Verify Transactions: COMMIT, ROLLBACK, SAVEPOINT
npm run test:transactions
```

### 🧾 What Each Test Suite Validates

| Test File | Validates |
|-----------|-----------|
| `connection.spec.ts` | Confirms a live pooled connection and `SELECT 1` sanity check |
| `crud.spec.ts` | Full lifecycle: `INSERT` → `SELECT` → `UPDATE` → `DELETE` with assertions after each step |
| `select.spec.ts` | 14 SELECT clause variations + `COUNT`, `SUM`, `AVG`, `MIN`, `MAX` |
| `joins.spec.ts` | `INNER JOIN`, `LEFT JOIN`, `RIGHT JOIN`, and simulated `FULL OUTER JOIN` |
| `transactions.spec.ts` | `COMMIT`, `ROLLBACK`, and `SAVEPOINT` behavior under failure scenarios |

---

## 🔍 Inspecting the Database in MySQL Workbench

### 1️⃣ View Tables via the Schemas Panel (GUI)
1. Open **MySQL Workbench** → connect to `localhost:3306`.
2. In the left sidebar, click the **Schemas** tab.
3. Click the **Refresh 🔄** icon at the top of the panel.
4. Expand **`playwright_demo` → Tables** to see:
   - `Customers`
   - `Departments`
   - `Employees`
   - `Orders`
   - `Products`
5. Hover over any table (e.g. `Customers`) → click the **grid icon 📊** to view records instantly.

### 2️⃣ Useful SQL Queries to Explore Data
```sql
USE playwright_demo;

-- Check all tables
SHOW TABLES;

-- Inspect table structure (columns, keys, types)
DESCRIBE Customers;

-- View raw data
SELECT * FROM Customers;
SELECT * FROM Departments;

-- Employees joined with Department details
SELECT
    e.employee_id, e.first_name, e.last_name, e.salary,
    d.department_name, d.location
FROM Employees e
INNER JOIN Departments d ON e.department_id = d.department_id;

-- Orders joined with Customer and Product details
SELECT
    o.order_id, o.order_date,
    c.email AS customer_email,
    p.product_name, o.quantity, o.total_amount
FROM Orders o
JOIN Customers c ON o.customer_id = c.customer_id
JOIN Products p  ON o.product_id  = p.product_id
LIMIT 10;
```

### 3️⃣ Watch Queries Executed by Playwright in Real Time

**Terminal Console Logs** — every query run by the framework is logged live:
```text
[DatabaseQueries] Executing Query: SELECT * FROM Customers | Params: []
[DatabaseQueries] INSERT into Customers: INSERT INTO Customers (first_name, last_name, email, phone, city, country) VALUES (?, ?, ?, ?, ?, ?)
[DatabaseQueries] UPDATE Customers: UPDATE Customers SET city = ?, phone = ? WHERE customer_id = ?
```

**Verify Test-Driven Changes in Workbench** — after running tests, confirm the changes landed:
```sql
SELECT * FROM playwright_demo.Customers ORDER BY customer_id DESC LIMIT 5;
```

---

## 🏛️ Key Relational Database Concepts

### 🔑 Primary Key (PK)
A column (or combination of columns) that **uniquely identifies each row** in a table.
- Examples: `Departments.department_id`, `Customers.customer_id`
- Automatically indexed and **cannot** contain `NULL`

### 🔗 Foreign Key (FK)
A field in one table that references the Primary Key of another table, **enforcing referential integrity**.
- Example: `Employees.department_id` references `Departments.department_id`
- Prevents an employee from being assigned to a non-existent department

### 🧩 Composite Key
A primary or unique key composed of **multiple columns** together.
- Example: `(customer_id, product_id, order_date)` uniquely identifying an order line item

### 📇 Index
A performance structure that speeds up lookups on specific columns (e.g., `email UNIQUE` implicitly creates an index).

---

## 🛡️ Best Practices Implemented

| Practice | Why It Matters |
|----------|-----------------|
| 🌀 **Connection Pooling** (`mysql.createPool()`) | Prevents connection bottlenecking, enables clean thread reuse |
| 🛡️ **Parameterized Queries** (`?` placeholders) | Completely prevents **SQL Injection** attacks |
| 📝 **Structured Logging** | Every query execution logs formatted SQL + parameters for audit traceability |
| 🧹 **Clean Teardown** (`DatabaseManager.disconnect()`) | Runs in `test.afterAll()` to prevent dangling connections |

---

## 🧯 Troubleshooting

| Issue | Likely Cause | Fix |
|-------|---------------|-----|
| `ER_ACCESS_DENIED_ERROR` | Wrong username/password in `.env` | Double-check `DB_USER` / `DB_PASSWORD` |
| `ECONNREFUSED` | MySQL server not running | Start MySQL service (`mysql.server start` or via Workbench/Services) |
| `Cannot add or update a child row` | Inserted a child record before its parent | Insert `Departments`/`Customers`/`Products` first |
| `ER_BAD_DB_ERROR` | Database not created yet | Run `npm run db:setup` or execute `schema.sql` |
| Tests hang / timeout | Connection pool not closed from a previous run | Restart terminal, ensure `afterAll()` disconnect runs |

---

## 📝 Closing Note

This framework is designed to help **SDETs and QA Engineers** move beyond UI-only automation and build real confidence in **data integrity** — the layer where most critical bugs quietly hide. By combining **Playwright's speed and reliability** with **direct MySQL validation**, you get faster, more meaningful tests that verify not just *"does the button work?"* but *"did the data actually persist correctly?"*

Feel free to fork this project, extend the schema, add new test suites, or use it as a reference for interview preparation. Contributions, suggestions, and improvements are always welcome. 🚀

If this framework helped you, consider ⭐ starring the repository and sharing it with fellow SDETs.

Happy Testing! 🧪✨

---

## 👤 Author

**Saran Kumar**