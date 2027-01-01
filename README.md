# Medique

Staff sign in at [/login](http://localhost:3000/login). The protected dashboard and the doctor and queue APIs read from PostgreSQL through Drizzle. The separate [/demo](http://localhost:3000/demo) workspace uses fictional records and resets on refresh. Never enter patient information into the demo.

## First sign-in

1. Use Node 22 or 24 and run `pnpm install --frozen-lockfile`. Configure the development database below. Keep your existing `.env.local` if you already have one.
2. Run `pnpm auth:setup` to generate a local Better Auth secret and set the site origin. Use exactly `http://localhost:3000` in your browser, or change `BETTER_AUTH_URL` to match your local origin and restart the server.
3. Run `pnpm db:check`. On a trusted private terminal, replace the example details and run the first command below once. Store the generated password in your password manager immediately. Never paste it into chat, logs or version control.
4. Run `pnpm dev`, open the login page and sign in with the email and generated password.

```powershell
pnpm staff:create super_admin "Your Name" "owner@example.org"
```

For new hospital staff, replace the sample email, name and hospital ID with the actual values. The hospital must already exist. The super admin can see hospital IDs under Hospitals.

```powershell
pnpm staff:create hospital_admin "Front Desk" "desk@example.org" 1
pnpm staff:create doctor "Doctor Name" "doctor@example.org" 1
```

The command creates one new identity and its role in a transaction. A duplicate email or invalid hospital rolls back the operation. Linking existing users and adding doctor profiles, assignments and OP sessions are separate administrative tasks. No accounts are seeded. There is no public signup, email verification or self-service password reset.

## Access and sessions

| Role | Access |
| --- | --- |
| Super admin | Hospital directory. Clinical access requires separate membership. |
| Hospital admin | Overview, patient list, staff, queue and waiting room for the selected hospital. |
| Doctor | Own active assignments and today's queue at the selected hospital. |

The server checks membership on each request. The optional `hospital` query parameter selects among authorized workspaces. The two read-only endpoints `GET /api/doctor` and `GET /api/queue` require hospital access. They return 401 without a session and 403 for an unauthorized hospital. The waiting room shows tokens and consultation locations without patient names or phone numbers. This is a staff-operated screen. Patients have no accounts.

Staff sessions use browser cookies and expire after eight hours. Sign out before leaving a shared terminal. Better Auth stores credentials separately from the legacy users table. Only the staff identity link and explicit membership or platform grants confer access. The legacy role and password fields are ignored.

For deployment, supply a separate random `BETTER_AUTH_SECRET` with at least 32 bytes of entropy and the exact HTTPS origin in `BETTER_AUTH_URL` without a trailing slash. Review trusted proxy headers and shared rate limiting before running multiple instances. Staff pages currently support reads. Registration, queue changes, patient QR lookup and SMS delivery are separate work.

## Connect Drizzle to Neon

1. In [Neon Console](https://console.neon.tech/), choose Medique, its development branch and the intended PostgreSQL database. A Git branch does not select a Neon branch.
2. In the repository root, copy `.env.example` to `.env.local` only if the latter does not exist. Set `DATABASE_URL` to the pooled PostgreSQL URL. Keep the provider's TLS parameters. For standard Neon endpoints the direct URL is derived automatically. To supply an explicit migration URL, set `DATABASE_URL_UNPOOLED` for the same branch and database with pooling disabled.
3. Run `pnpm db:ping`. This checks the connection before any tables exist. It makes no changes.
4. For a new database or one with matching Drizzle history, run `pnpm db:migrate`. For manually created tables or a different history, compare them to the migration files first. Do not run a reset to resolve a conflict.
5. Run `pnpm db:check` to check all 17 expected tables. Restart any running Next.js server after changing the environment.

Keep credentials in the server environment. Shell variables override the local files. Configure separate credentials for hosted deployments. Never use a public variable prefix for database URLs.

## Schema decisions

- Platform access belongs in `platform_admins`. Hospital staff roles come from `hospital_members`. An account can work at multiple hospitals. A platform administrator does not need a hospital membership.
- A doctor profile is linked to a staff user. A hospital assigns that profile to a department with a default room and fee. Session records preserve the actual room and fee for a specific day. The existing `op_sessions.doctor_id` column points to the doctor's **user ID**.
- Registration belongs to a hospital administrator. New patients need a hospital ID. Legacy patients with unknown ownership remain unassigned until manually verified. Phone numbers are optional and may be shared by relatives.
- Use `op_tickets` for new visits. Store amounts in integer paise. The stable token is unique per session. Only waiting patients occupy queue positions. For reinsertion, serialize changes on the session and move occupied positions out of the way before assigning the new position.
- SMS jobs and queue events must reference a ticket at the same hospital. The event actor is optional for system events. One confirmation and one reminder are allowed per ticket. Update an existing message when retrying delivery.
- Database constraints guard relationships. Keep authorization and scoped reads on the server. The historical `queue` table has no hospital boundary.

Migration 0002 copies the latest session defaults for each assignment and derives event and SMS ownership from tickets. Resolve missing doctor profiles, wrong staff roles, invalid sessions or duplicate waiting positions in the source data before retrying a rejected migration. No existing account receives platform access automatically.

## Schema checks

- `node --test scripts/connection.test.mjs` tests URL selection without a network connection.
- Set `MEDIQUE_TEST_URL` to a dedicated empty test database, then run `node --test scripts/schema.test.mjs`. The test upgrades fixtures in a transaction and rolls back. It skips when no test URL is configured.
- Run `pnpm db:generate` after editing the schema. Review the SQL and any required data migrations before applying them.

## Authentication checks

Run `pnpm lint` and `pnpm build`. To run all tests, configure `MEDIQUE_TEST_URL` as described above and `MEDIQUE_AUTH_TEST_URL` for a **different, disposable, empty local PostgreSQL database** named `medique_auth_test`. Run `node --test scripts/*.test.mjs` with port 3200 free. The auth suite starts the production build on loopback, applies migrations and creates fictional staff and visits. It leaves test data in that database. Use a fresh test database for each run. Database tests skip when their respective URLs are absent.
