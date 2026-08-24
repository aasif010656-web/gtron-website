# GTRON Catalogue Project Handoff

This archive contains the complete portable GTRON Catalogue project for continuation from another Manus project ID or development environment. It includes the React 19 storefront, Express/tRPC backend, Drizzle schema and migrations, admin catalogue controls, PWA files, Android TWA source, current theme/loading fixes, tests, and project history notes.

## Included

The archive includes all application source under `client/`, `server/`, `shared/`, `storage/`, and `drizzle/`; project configuration and lockfiles; public PWA metadata and service-worker files; the `android-apk/` Android wrapper source; `todo.md`; and the current release APK copied to `release-artifacts/gtron-catalogue-v4.apk` for convenience. The portable transfer folder contains a current categories/products backup, an export script, a new-project prompt, a secure configuration checklist, and a guided restore sequence.

The Android theme fix uses the TWA launch marker `?app=android`. On the first APK launch, stale dark-theme storage is cleared and the app opens light. Later bulb-selected theme choices are preserved across relaunches. The web version keeps its ordinary theme persistence behavior.

## Intentionally excluded

Secrets, `.env` files, database passwords, OAuth credentials, private signing keystores, `node_modules`, Gradle/build caches, Vite output, local logs, and machine-specific `local.properties` are excluded. The signing key is private and cannot be reconstructed from this archive. The included APK is already signed, but future APK releases require the original release keystore or a deliberate new signing key; a new key may require uninstalling the existing APK before installation.

## Web setup

Use Node.js 22 or a compatible recent Node.js version and pnpm. From the project root, install dependencies with `pnpm install`. Configure the required runtime environment variables through the new project’s secret manager; do not commit `.env` files. The required values include the database URL, JWT/OAuth settings, Manus Forge URLs and keys, owner values, and the existing GTRON admin credential secrets.

Run `pnpm exec tsc --noEmit` for type validation, `pnpm test -- --run` for the test suite, and `pnpm run dev` for local development. The application is full-stack and requires the database-backed server runtime; static hosting alone will not preserve catalogue editing or authentication.

## Database and catalogue data

The Drizzle schema and migration files are included under `drizzle/`. The current portable category and product records are included in `transfer/catalogue-backup.json`, while `scripts/export-catalogue.mjs` can create a refreshed backup in a trusted environment. Before applying any migration in a new environment, compare it with the existing live database and take a backup. Do not run destructive SQL or recreate the database if the goal is to preserve the current catalogue. Product image bytes remain in the configured object-storage service; the backup preserves their image references and must remain connected through the approved storage configuration.

## Android build

The Android project is under `android-apk/`. Set a valid Android SDK path in a local, uncommitted `android-apk/local.properties` file, install the compile SDK and build tools required by `android-apk/app/build.gradle`, and use a full JDK. Run `./gradlew assembleRelease` from `android-apk/`. Sign the unsigned output with the authorized GTRON release keystore before distributing it. Never place the keystore or its passwords inside the project ZIP.

## Continuation checklist

Import or upload this ZIP into the new project, read this file first, configure secrets, connect the existing database and object storage, install dependencies, run type checks and tests, then verify the public catalogue and protected admin flow. Preserve the existing project’s database connection and storage references if the current product data must remain unchanged.

## Current release information

The included APK is GTRON Catalogue version 4. Its verified SHA-256 checksum is `26a604fd264092e7aac7479f34a3f1ff8afde069342c64451c80187a8370e2cd`. The source checkpoint containing the latest web changes is `99088fec`.
