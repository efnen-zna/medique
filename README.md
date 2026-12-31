# Medique

The dashboard uses fictional data. Authentication and API endpoints are placeholders. The database can be configured independently. Do not enter real patient information into the demo.

## Start the UI

Run `pnpm install --frozen-lockfile` and `pnpm dev`. Open http://localhost:3000/dashboard.

## Connect Drizzle to Neon

1. In [Neon Console](https://console.neon.tech/), choose Medique, its development branch and the intended PostgreSQL database. A Git branch does not select a Neon branch.
2. In the repository root, copy `.env.example` to `.env.local` only if the latter does not exist. Set `DATABASE_URL` to the pooled PostgreSQL URL. Keep the provider's TLS parameters. For standard Neon endpoints the direct URL is derived automatically. To supply an explicit migration URL, set `DATABASE_URL_UNPOOLED` for the same branch and database with pooling disabled.
3. Run `pnpm db:ping`. This checks the connection before any tables exist. It makes no changes.
4. For a new database or one with matching Drizzle history, run `pnpm db:migrate`. For manually created tables or a different history, compare them to the migration files first. Do not run a reset to resolve a conflict.
5. Run `pnpm db:check` to check all 13 expected tables. Restart any running Next.js server after changing the environment.

Keep credentials in the server environment. Shell variables override the local files. Configure separate credentials for hosted deployments. Never use a public variable prefix for database URLs.

## Schema decisions

- Platform access belongs in `platform_admins`. Hospital staff roles come from `hospital_members`. An account can work at multiple hospitals. A platform administrator does not need a hospital membership.
- A doctor profile is linked to a staff user. A hospital assigns that profile to a department with a default room and fee. Session records preserve the actual room and fee for a specific day. The existing `op_sessions.doctor_id` column points to the doctor's **user ID**.
- Registration belongs to a hospital administrator. New patients need a hospital ID. Legacy patients with unknown ownership remain unassigned until manually verified. Phone numbers are optional and may be shared by relatives.
- Use `op_tickets` for new visits. Store amounts in integer paise. The stable token is unique per session. Only waiting patients occupy queue positions. For reinsertion, serialize changes on the session and move occupied positions out of the way before assigning the new position.
- SMS jobs and queue events must reference a ticket at the same hospital. The event actor is optional for system events. One confirmation and one reminder are allowed per ticket. Update an existing message when retrying delivery.
- Database constraints guard relationships. Server-side authorization and scoped reads are still required before exposing any records. Do not expose the old unscoped query helpers or use the historical `queue` table for new registrations.

Migration 0002 copies the latest session defaults for each assignment and derives event and SMS ownership from tickets. Resolve missing doctor profiles, wrong staff roles, invalid sessions or duplicate waiting positions in the source data before retrying a rejected migration. No existing account receives platform access automatically.

## Schema checks

- `node --test scripts/connection.test.mjs` tests URL selection without a network connection.
- Set `MEDIQUE_TEST_URL` to a dedicated empty test database, then run `node --test scripts/schema.test.mjs`. The test upgrades fixtures in a transaction and rolls back. It skips when no test URL is configured.
- Run `pnpm db:generate` after editing the schema. Review the SQL and any required data migrations before applying them.
