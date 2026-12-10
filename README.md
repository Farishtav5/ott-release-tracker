# OTT Release Tracker

## Setup

1. Make sure MySQL is running and the `ott_release_tracker` database exists.
2. Apply the schema: `mysql -h 127.0.0.1 -P 3306 -u YOUR_USER -p < server/src/db/schema.sql`.
3. Copy `server/.env.example` to `server/.env` and fill in your local MySQL settings.
4. Install dependencies with `npm install`.

If you already have the database, reapply the schema command after pulling updates that add tables. The schema uses `CREATE TABLE IF NOT EXISTS`, so this adds missing tables without dropping existing release data.

## Run locally

Open two terminals in the project folder:

- API: `npm run dev:server` (http://localhost:3001)
- Web app: `npm run dev:client` (http://localhost:5173)

The API health endpoint at `/api/health` checks the MySQL connection.
The admin interface is available in the web app without authentication for this initial version.

To confirm the backend can reach MySQL, open `http://localhost:3001/api/health` after starting the API. A successful response includes `"database":"connected"`.
