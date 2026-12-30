# Medique

Outpatient queue management UI. The dashboard currently uses fictional data. Authentication is a placeholder. Do not use real patient information.

## Local development

1. Install dependencies with `pnpm install --frozen-lockfile`.
2. Copy `.env.example` to `.env.local` and set `DATABASE_URL` to a private PostgreSQL development database URL. Runtime environment variables take precedence. Keep provider TLS options. Do not use a NEXT_PUBLIC_ prefix.
3. Run `pnpm db:migrate` against an empty development database or a database with the matching Drizzle migration history. Inspect existing tables before migrating any other database.
4. Run `pnpm db:check` to verify all expected tables are visible.
5. Run `pnpm dev` and open http://localhost:3000/dashboard.

The legacy queue table is preserved. New queue entries belong in op_tickets. Historical patients without a confirmed hospital must be assigned to their verified hospital before issuing a ticket. Fees are integer paise.

Environment files are private to each machine. Configure a separate DATABASE_URL for hosted previews.
