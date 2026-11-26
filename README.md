# CPS510 A9 Car Rental

## Requirements

- Node.js 18 or newer
- TMU Oracle database

## Setup

```bash
cp server/.env.example server/.env   # fill in DB_USER, DB_PASSWORD, DB_CONNECT_STRING
npm run setup
npm run build
npm start
```

Open <http://localhost:3000> and enter the password. It is `510g8a9` by default; set `APP_PASSWORD` in
the `.env` to change it.

## Menu

1. Drop tables
2. Create tables
3. Populate tables
4. Query tables
5. Exite.
