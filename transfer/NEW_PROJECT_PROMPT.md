# Paste this into the new project after uploading the ZIP

Continue this existing **GTRON Catalogue** full-stack project. Read `HANDOFF.md` and `transfer/SETUP.md` before making changes. Preserve the React storefront, tRPC/Express server, Drizzle schema and migrations, protected admin panel, PWA behavior, Android TWA source, bulb-controlled theme behavior, and the Android cold-launch light reset.

Use `transfer/catalogue-backup.json` as the portable product/catalogue backup. First configure all required secrets through the project Secret settings, then connect a MySQL/TiDB database, apply the schema and migrations safely, restore the catalogue only after reviewing the backup, install dependencies with `pnpm install`, and run `pnpm exec tsc --noEmit` plus `pnpm test -- --run`. Do not put any credential, private signing key, or `.env` file into source control. Do not overwrite a live database without creating a backup.
