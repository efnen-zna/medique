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

For new hospital staff, replace the sample email, name and hospital ID with the actual values. Use an existing active hospital ID from the directory. The dashboard can also create receptionist and doctor accounts.

```powershell
pnpm staff:create hospital_admin "Front Desk" "desk@example.org" 1
pnpm staff:create doctor "Doctor Name" "doctor@example.org" 1
```

The command creates one new identity and its role in a transaction. A duplicate email or invalid hospital rolls back the operation. For a doctor created here, use **Doctors → Complete profile** before assigning a department. Linking an existing account to another hospital requires a separate membership grant. No accounts are seeded. There is no public signup, email verification or self-service password reset.

## Hospital onboarding

Apply migration `0004_hospital_onboarding` once per database through `pnpm db:migrate`. Existing hospitals remain active. Fill in missing registration and contact data when editing them.

1. Sign in as a super admin and open [Hospital network](http://localhost:3000/dashboard/admin?hospital=platform). The four totals cover the entire network. **Need an admin** counts active hospitals without a hospital admin linked to an authentication account.
2. Choose **Add hospital**. Enter the name, registration number, contact email, phone, street address, city and state or region. Registration numbers are stored in uppercase and unique across the network. Phone numbers require 7 to 15 digits.
3. Search by name, location, registration number, email or phone. Choose a status and select **Apply**. The directory lists ten hospitals per page, newest first.
4. Open **Manage → Details** to edit the record. If someone else saved first, refresh the directory and review their changes before retrying.
5. Open **Manage → Admins** and enter a new receptionist's name and work email. Save the generated password before dismissing the panel and share it privately. The password is displayed once. It stays valid until changed. No email is sent.
6. Use **Manage → Access** to confirm suspension or reactivation. Suspension blocks new staff provisioning and denies staff access to that hospital on their next server request. It preserves records and other memberships. Existing browser content can remain visible until navigation or refresh. Reactivation restores existing memberships.

Super admin writes use same-origin JSON requests to `POST /api/platform/hospitals`, `PATCH /api/platform/hospitals`, `POST /api/platform/hospitals/admins` and `PATCH /api/platform/hospitals/status`. Both PATCH operations require the current record version. The account endpoint always creates a hospital admin.

## Hospital admin workflow

Sign in with the hospital admin account and select the intended hospital. These changes use the existing PostgreSQL tables through Drizzle. No additional migration is needed after `0004_hospital_onboarding`.

1. Use **Departments** to create or rename a department. Only departments without assignments can be removed.
2. Choose **Doctors → Add doctor**. Enter the doctor's name, email, specialization and license number. Save the generated password and share it privately. It is shown once and no email is sent.
3. Select **Assign department** and set the default room and OP fee in rupees. Defaults apply to new sessions. Each assignment can be enabled or disabled separately.
4. In **Schedule**, choose a date and press **View**, then **Add session**. Choose a doctor and department, a same-day time range in India time, a room and a token prefix unique to that hospital and date. Adjust the fee if needed. A doctor cannot be scheduled in two places at once. Rooms cannot overlap within a hospital. Back-to-back sessions are allowed.
5. Use **Pause** and **Resume** for breaks. **Close** permanently ends the session and releases the time slot. Disabling an assignment preserves its reservations. Resolve all waiting, called, consulting and missed tickets before closing a session or disabling its assignment.

Fees are stored as integer paise. Once a session has a ticket, its details and fee are locked. Doctors have read-only access to their own schedules.

## Access and sessions

| Role | Access |
| --- | --- |
| Super admin | Hospital onboarding, admin provisioning and suspension. Clinical access requires separate membership. |
| Hospital admin | Manage departments, doctors and schedules. View patient list, queue, daily totals and waiting room for the selected hospital. |
| Doctor | Own active assignments, consultation schedule and today's queue at the selected hospital. |

The server checks membership on each request. The optional `hospital` query parameter selects among authorized workspaces. The two read-only endpoints `GET /api/doctor` and `GET /api/queue` require hospital access. They return 401 without a session and 403 for an unauthorized hospital. The waiting room shows tokens and consultation locations without patient names or phone numbers. This is a staff-operated screen. Patients have no accounts.

Staff sessions use browser cookies and expire after eight hours. Sign out before leaving a shared terminal. Better Auth stores credentials separately from the legacy users table. Only the staff identity link and explicit membership or platform grants confer access. The legacy role and password fields are ignored.

For deployment, supply a separate random `BETTER_AUTH_SECRET` with at least 32 bytes of entropy and the exact HTTPS origin in `BETTER_AUTH_URL` without a trailing slash. Review trusted proxy headers and shared rate limiting before running multiple instances. Patient registration, queue changes, patient QR lookup and SMS delivery are separate work.

## Connect Drizzle to Neon

1. In [Neon Console](https://console.neon.tech/), choose Medique, its development branch and the intended PostgreSQL database. A Git branch does not select a Neon branch.
2. In the repository root, copy `.env.example` to `.env.local` only if the latter does not exist. Set `DATABASE_URL` to the pooled PostgreSQL URL. Keep the provider's TLS parameters. For standard Neon endpoints the direct URL is derived automatically. To supply an explicit migration URL, set `DATABASE_URL_UNPOOLED` for the same branch and database with pooling disabled.
3. Run `pnpm db:ping`. This checks the connection before any tables exist. It makes no changes.
4. For a new database or one with matching Drizzle history, run `pnpm db:migrate`. For manually created tables or a different history, compare them to the migration files first. Do not run a reset to resolve a conflict.
5. Run `pnpm db:check` to check all 17 expected tables and onboarding columns. Restart any running Next.js server after changing the environment.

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
