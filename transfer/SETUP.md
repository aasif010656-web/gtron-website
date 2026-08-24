# New Project ID Setup

This folder makes a GTRON transfer easier after the ZIP is uploaded to a new project. The source code and portable catalogue backup are already included. The new project environment must still provide its own protected credentials.

## What the next project can restore automatically

The new project can use the included source, `drizzle/` schema and migrations, `transfer/catalogue-backup.json`, PWA assets, Android wrapper, test suite, and `release-artifacts/gtron-catalogue-v4.apk`. An agent can install dependencies, run checks, create a database schema, and load the portable catalogue backup after it receives approved database credentials.

## What must be connected securely in the new ID

Use `transfer/CONFIGURATION_TEMPLATE.md` as the secret-management checklist and set actual values only through the new project’s secure Secrets UI. The required protected items are the database connection, session/OAuth values, GTRON admin credentials, and any storage credentials. The private Android signing key is intentionally absent. Retain it in owner-controlled secure storage; without the same key, Android treats future APKs as a different app signature and may require uninstalling the previous APK.

## Recommended restore order

Create or connect a MySQL/TiDB database, configure the secrets, run `pnpm install`, then inspect and apply the Drizzle migrations. Review `transfer/catalogue-backup.json` before importing it; preserve the original IDs only if the destination database is new. Run `pnpm exec tsc --noEmit` and `pnpm test -- --run`, start the application, verify the public catalogue and admin login, then rebuild the Android release only after confirming the TWA domain and signing setup.

## Refreshing the backup before a future transfer

With `DATABASE_URL` configured in a trusted environment, run `node scripts/export-catalogue.mjs transfer/catalogue-backup.json`. This exports product and category content only; it does not export users, sessions, credentials, or private keys.
