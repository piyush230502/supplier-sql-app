# Supplier SQL API

A clean, production-ready REST API built with **Node.js**, **Express.js**, and **MySQL** (`mysql2/promise` with connection pooling) that inserts a nested supplier JSON payload into 4 normalized MySQL tables atomically inside a single transaction.

---

## Summary

This project exposes a single `POST /api/suppliers` endpoint that accepts a nested supplier JSON payload and inserts it atomically into four normalized CODA interface tables inside a single MySQL transaction.

| Table | Purpose | Primary Key |
|-------|---------|-------------|
| `oas_linkelement` | Core supplier record | Composite PK (`linkcode`, `seqno`, `cmpcode`) |
| `oas_linkaddrlist` | Address records (Address1, Address2, ...) | Composite PK (`linkcode`, `seqno`, `cmpcode`, `lstseqno`) |
| `oas_linkgrplist` | Group record | Composite PK (`linkcode`, `seqno`, `cmpcode`, `lstseqno`) |
| `oas_linkmedialist` | Media record | Composite PK (`linkcode`, `seqno`, `cmpcode`, `lstseqno`) |

All inserts run inside one MySQL transaction (`beginTransaction` → `commit` / `rollback`). Parameterized queries (`?`) are used everywhere to prevent SQL injection. Fixed columns have hardcoded DEFAULT values in the database schema — **no `crypto.randomUUID()` is used**, and the `crypto` library is omitted entirely since no valid integer use case exists here.

## Folder Structure

```
supplier-sql-app/
├── server.js               # Entry point — starts Express server
├── app.js                  # Express app setup, middleware, route mounting
├── constant.js             # Table name constants
├── .env.example            # Example environment variables
├── package.json            # Dependencies & npm scripts
├── README.md               # This file
├── sql/
│   └── supplier_schema.sql # CREATE TABLE statements (4 CODA tables)
├── helpers/
│   └── helper.js           # MySQL connection helper (mysql2/promise + dotenv)
├── controllers/
│   └── supplierController.js  # Validation + transactional insert logic
└── routes/
    └── supplierRoutes.js   # POST /api/suppliers route
```

## Architecture & Dataflow

### High-Level Architecture

```
┌─────────────┐      ┌──────────────┐      ┌─────────────────┐
│   Client    │─────▶│  Express.js  │─────▶│   MySQL (Pool)  │
│ (Postman)   │      │   (app.js)   │      │   (mysql2/p)    │
└─────────────┘      └──────────────┘      └────────┬────────┘
                                                    │
                              ┌─────────────────────┼─────────────────────┐
                              │                     │                     │
                              ▼                     ▼                     ▼
                       ┌────────────┐          ┌────────────┐          ┌────────────┐
                       │oas_        │          │oas_        │          │oas_        │
                       │linkelement │          │linkaddrlist│          │linkgrplist │
                       └────────────┘          └────────────┘          └────────────┘
                                                      │
                                                      ▼
                                               ┌────────────┐
                                               │oas_        │
                                               │linkmedialist│
                                               └────────────┘
```

### Request Dataflow

```
Client POST /api/suppliers
        │
        ▼
┌─────────────────┐
│  app.js         │  express.json() parses body
│  (middleware)   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  routes/        │  Matches POST /api/suppliers
│  supplierRoutes │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ controllers/    │  1. Validate Id, Code, Name, CustomName
│ supplierController│ 2. getConnection() from helper
│                  │ 3. beginTransaction()
│                  │ 4. INSERT oas_linkelement  (seqno, cmpcode, name, sname)
│                  │ 5. INSERT oas_linkaddrlist
│                  │       - Object.entries(AddressInfo) loop
│                  │ 6. INSERT oas_linkgrplist  (group record)
│                  │ 7. INSERT oas_linkmedialist (media record, medcode='TT')
│                  │ 8. commit()
│                  │ 9. release connection
└────────┬────────┘
         │
   success (200) / duplicate (200 + code:413) / error (400/500)
         ▼
    JSON response to client
```

### Transaction Flow

```
START
 │
 ├─ getConnection() from helper
 ├─ beginTransaction()
 │
 ├─ INSERT oas_linkelement      ─┐
 ├─ INSERT oas_linkaddrlist      │  All-or-nothing
 ├─ INSERT oas_linkgrplist       │  If ANY fails → ROLLBACK
 ├─ INSERT oas_linkmedialist     ─┘
 │
 ├─ commit()  → 200 OK
 │
 └─ catch error → rollback() → release connection → 4xx/500
```

## Installation Guide

### Prerequisites

- Node.js >= 18 (tested with v24.17.0)
- MySQL Server >= 8.0 (running locally or remotely)

### 1. Clone / open the project

```powershell
cd e:\BRIGHT-MEDIA-PROJECTS\boss-studio-projects\supplier-sql-app
```

### 2. Install dependencies

```powershell
npm install
```

### 3. Configure environment

Copy `.env.example` to `.env` and update the values:

```powershell
copy .env.example .env
```

Edit `.env`:

```ini
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=CodamiddleDb
DB_CONNECTION_LIMIT=10
```

### 4. Create the database and tables

Load the schema into MySQL:

```powershell
mysql -u <DB_USER> -p <DB_NAME> < sql/supplier_schema.sql
```

Or run the SQL manually in a MySQL client:

```sql
CREATE DATABASE IF NOT EXISTS CodamiddleDb;
USE CodamiddleDb;
-- then run the CREATE TABLE statements from sql/supplier_schema.sql
```

### 5. Start the server

```powershell
npm start
# or
node server.js
```

You should see:

```
Server running on http://localhost:3000
```

## API Reference

### POST /api/suppliers

Inserts a nested supplier payload into all 4 CODA tables atomically inside a single transaction.

**URL:** `POST http://localhost:3000/api/createSupplierDetailsInCoda`  
**Content-Type:** `application/json`

#### Request Body

```json
{
  "Name": "ABC Technologies Pvt Ltd",
  "CustomName": "ABC Tech",
  "Id": 1001,
  "Code": "SUP-001",
  "AddressInfo": {
    "Address1": {
      "Address": "123, Connaught Place",
      "City": "New Delhi",
      "Country": "India",
      "PostalCode": 110001
    },
    "Address2": {
      "Address": "45, Sector 18",
      "City": "Noida",
      "Country": "India",
      "PostalCode": 201301
    }
  }
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `Name` | string | Yes | Supplier legal name (maps to `oas_linkelement.name`) |
| `Id` | integer | Yes | Supplier sequence number (maps to `oas_linkelement.seqno`) |
| `Code` | string | Yes | Supplier company code (maps to `oas_linkelement.cmpcode`) |
| `CustomName` | string | Yes | Supplier short name (maps to `oas_linkelement.sname`) |
| `AddressInfo` | object | No | Key → address details (`Address1`, `Address2`, ...) |

**AddressInfo fields** (per key): `Address`, `City`, `Country`, `PostalCode`

All other columns in the 4 tables have FIXED DEFAULT values defined in the schema and do not need to be passed in the request.

#### Success Response (200 OK)

```json
{
  "success": true,
  "data": {
    "seqno": 1001,
    "cmpcode": "SUP-001"
  },
  "message": "Supplier inserted successfully"
}
```

#### Error Responses

| Status | Body | Meaning |
|--------|------|---------|
| `400 Bad Request` | `{ "success": false, "error": "Missing required fields", "message": "Id, Code, Name, and CustomName are required" }` | Validation failed |
| `200 OK` | `{ "success": false, "code": 413, "error": "Duplicate record", "message": "Supplier with this ID and Code already exists" }` | Duplicate supplier `seqno` + `cmpcode` |
| `500 Internal Server Error` | `{ "success": false, "error": "Database error", "message": "..." }` | Transaction rolled back |

## Postman Testing (Sample JSON)

### Step 1 — Create the request

1. Open Postman → **New** → **HTTP Request**.
2. Set method to **POST** and URL to `http://localhost:3000/api/suppliers`.
3. Under the **Body** tab, select **raw** and set type to **JSON**.
4. Paste the sample JSON body shown in the API Reference section.

### Step 2 — Send

Click **Send**. You should receive:

```
Status: 200 OK
Body:   { "success": true, "data": { "seqno": 1001, "cmpcode": "SUP-001" }, "message": "Supplier inserted successfully" }
```

### Step 3 — Verify in MySQL

Run these queries to confirm data landed in all 4 tables:

```sql
-- Supplier root record
SELECT * FROM oas_linkelement WHERE seqno = 1001 AND cmpcode = 'SUP-001';

-- Address records
SELECT * FROM oas_linkaddrlist WHERE seqno = 1001 AND cmpcode = 'SUP-001';

-- Group record
SELECT * FROM oas_linkgrplist WHERE seqno = 1001 AND cmpcode = 'SUP-001';

-- Media record
SELECT * FROM oas_linkmedialist WHERE seqno = 1001 AND cmpcode = 'SUP-001';
```

### Step 4 — Test edge cases

| Test | Body tweak | Expected |
|------|-----------|----------|
| Missing `Name` | omit `Name` | `400` with `success: false` |
| Missing `Id` | omit `Id` | `400` with `success: false` |
| Missing `Code` | omit `Code` | `400` with `success: false` |
| Missing `CustomName` | omit `CustomName` | `400` with `success: false` |
| Duplicate `Id`+`Code` | reuse same `Id` and `Code` | `200` with `success: false, code: 413` |
| Empty body | `{}` | `400` |
| Invalid JSON | malformed text | `400` (express.json) |

## Troubleshooting

| Problem | Likely cause | Fix |
|---------|--------------|-----|
| `ER_ACCESS_DENIED_ERROR` | Wrong DB credentials in `.env` | Verify `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT` |
| `ER_NO_SUCH_TABLE` | Schema not loaded | Run `mysql -u <user> -p <db> < sql/supplier_schema.sql` |
| `ER_DUP_ENTRY` | Supplier `seqno`+`cmpcode` already exists | Use a unique `Id` and `Code` combination |
| `ECONNREFUSED` | MySQL not running | Start MySQL service: `net start MySQL80` (Windows) |
| `Cannot find module 'express'` | `node_modules` missing | Run `npm install` |

## Key Implementation Notes

- **Connection helper:** `helpers/helper.js` exports a `getConnection()` function that creates a `mysql2/promise` pool and returns a pooled connection.
- **Transaction:** `beginTransaction()` → all 4 inserts → `commit()`. On any error, `rollback()` is issued and the connection is released in `finally`.
- **Parameterized queries:** Every `INSERT` uses `?` placeholders — no string concatenation of user input.
- **Dynamic address iteration:** `Object.entries(AddressInfo)` loops over each address key (`Address1`, `Address2`, …) and inserts one row per address into `oas_linkaddrlist` with incrementing `lstseqno`.
- **Fixed columns:** Columns like `linkcode`, `operation`, `status`, `elmlevel`, `accounttype`, `statpay`, `matchable`, `summary`, `split`, `settle`, `paper`, `elec`, `subanal`, `keepturn`, `custsuppacc`, `enablepay`, `medcode`, `transferred` have hardcoded DEFAULT values in the schema — they are not passed in the request.
- **No `crypto` library:** Omitted entirely; no valid integer-compatible use case exists in this scope.
- **Response format:** Follows `database-write-controller` skill conventions — `success`, `data`, `message`, `error` properties; `200 + success:false + code:413` for duplicates; `400` for validation failures; `500` for server errors.