# GTRON Catalogue Build Tasks

- [x] Consolidate extracted product models, categories, and approved descriptions into a catalogue data structure.
- [x] Add secure admin authentication and persistent product data management.
- [x] Create admin controls for price text (including currency notation such as KD), product image, category, model number, and description.
- [x] Update the public catalogue to filter products by category and display managed product information.
- [x] Verify product edits are reflected on the public site and provide usage guidance.
- [x] Import all category-wise model numbers and descriptions from the user-provided Web.zip catalogue data.
- [x] Link the available ZIP product images to their matching model numbers while preserving the ability to replace them later.
- [x] Provide image upload, image replacement, and price editing controls in the protected GTRON admin panel.
- [x] Diagnose and restore the mobile GTRON testing URL that currently returns a 404 page.
- [x] Close custom-domain publishing task: user chose the free Manus subdomain and will not purchase/connect a paid custom domain.
- [x] Verify the public storefront renders without admin login; admin routes remain protected.
- [x] Rebuild the public GTRON navigation as a responsive marketplace header with a functional desktop menu, mobile drawer, and fixed mobile navigation.
- [x] Add marketplace-style search, category browsing, filter controls, and a responsive product-grid layout for desktop and phone screens.
- [x] Present each product through a dedicated responsive detail experience while keeping the existing GTRON catalogue data and admin controls intact.
- [x] Display the imported product descriptions clearly in the public catalogue and product detail view.
- [x] Add the supplied India, Sri Lanka, Nepal, Bangladesh, Oman, Qatar, and Japan service contact locations to the website.
- [x] Improve product discovery with searchable catalogue controls, richer product details, and direct service-contact actions.
- [x] Extract and store structured product specifications from the available catalogue descriptions.
- [x] Display structured specifications in each public GTRON product detail view.
- [x] Extend catalogue search to interpret natural-language queries across model numbers, descriptions, specifications, and categories.

- [x] Link the Japan manufacturing address to an accessible Google Maps destination.
- [x] Apply verified packaging specifications to the matching GT-1043HDB blender and GT-2306IRC infrared cooker records.
- [x] Enlarge the GTRON brand identity and add reduced-motion-safe hero background animation.
- [x] Add About and Admin Login actions to the hamburger navigation.
- [x] Restore server-validated credentials-based admin login with managed runtime secrets and a signed session cookie.
- [x] Add Vitest coverage for valid credentials, rejected credentials, and session-token verification.

## Outstanding user actions
- [x] Confirm the free Manus storefront is publicly accessible; user-side visibility guidance was provided.
- [x] Close custom-domain task: user chose not to purchase or connect `gtronkw.com` because the project must remain free; free Manus subdomain remains the active address.

## Historical rollback note
- [x] Reapplied the pending refinements after restoring the stable 5f8ba8ad baseline.

## Admin editor improvements
- [x] Make the product editor dialog fully usable on mobile, with clear image, description, price, and specifications controls.
- [x] Add an administrator product-creation flow with category, model, image, description, specifications, price, visibility, and display order.

## Installable web app
- [x] Prepare transparent GTRON home-screen icon assets from the supplied logo.
- [x] Add a web-app manifest and iOS/Android metadata so the catalogue can be added to a phone home screen.

## GitHub source synchronization
- [x] Connect the current GTRON website source to aasif010656-web/gtron-website without losing the deployed project history.
- [x] Verify the GitHub repository can be cloned and edited from external development platforms while retaining the built-in admin management flow.
- [x] Clone the GitHub mirror into a clean workspace and validate that dependencies install and the project type-checks successfully.
- [x] Confirm the GitHub-mirrored source retains the administrator login, product editing, and product-creation implementation and test coverage.

## Hosting migration assessment
- [x] Assess GitHub Pages compatibility with the database-backed GTRON catalogue and protected administrator functions.
- [x] Assess and close GitHub-hosting migration: user chose Manus hosting to preserve full-stack features at no additional hosting migration cost.

## Firebase deployment assessment
- [x] Assess the existing GTRON React, Express, MySQL, and S3 implementation for Firebase Hosting, Firestore, Authentication, and Storage compatibility.
- [x] Assess and close Firebase migration: user chose to continue with the existing free Manus setup instead of enabling Firebase billing.
- [x] Close Firebase billing/project configuration task without making changes, following the user’s free-plan decision.

## Firebase trial migration
- [x] Preserve the current deployment; Firebase trial migration was intentionally not started.
- [x] Close Firebase trial configuration task without enabling paid services.
- [x] Close Firebase data-copy task without copying live catalogue data to an unapproved external environment.

## Approved free-plan improvements and APK
- [x] Verify public visitor access at `/`; enforce a redirect from `/admin` to `/` for missing or non-admin sessions while keeping server procedures protected.
- [x] Add SEO metadata, robots.txt, sitemap, and shareable product URLs.
- [x] Add product share actions and WhatsApp enquiry links with model context.
- [x] Add English/Malayalam interface labels without changing product data.
- [x] Add admin product search, category filtering, existing price/visibility editing, protected backup, and safe non-destructive management controls; destructive delete and audit history remain intentionally excluded.
- [x] Add protected JSON catalogue export backup containing product data, categories, and image references; import is intentionally excluded to avoid accidental overwrites.
- [x] Improve image loading with lazy loading, contain sizing, upload validation, and a visible public broken-image fallback.
- [x] Improve PWA offline shell, reduced-motion behavior, loading/error states, mobile navigation, and responsive layout.
- [x] Prepare an Android APK packaging path using the existing PWA without adding paid services.
- [x] Add focused Vitest coverage for catalogue actions, protected export, and hero hints, then run the full suite: 8 files and 23 tests passing.
- [x] Capture desktop and mobile responsive screenshots and save the completed implementation checkpoint.

## Interactive hero and dialog refinements
- [x] Fix product detail close button so the dialog closes through the explicit button, backdrop, and Escape key.
- [x] Add a subtle animated kitchen light shimmer to the Home hero background.
- [x] Add an interactive hanging ceiling bulb that toggles dark and normal light themes when tapped.
- [x] Add a normal-sized GTRON wall logo to the Home hero scene.
- [x] Add an automatically glowing small candle in the dark theme.
- [x] Add a desktop-visible TV interaction that turns on and blinks the GTRON logo exactly three cycles; hide the hotspot below the desktop breakpoint.
- [x] Verify hero interaction states in code, add reduced-motion fallbacks and helper tests, validate close URL cleanup, and capture final desktop/mobile screenshots.

## Hero interaction hints and reusable workflow skill
- [x] Add visible, hover/focus/tap-friendly hints explaining that the hanging bulb changes theme and the TV turns on with a GTRON blink.
- [x] Add automated coverage for the shared hero hint labels and preserve reduced-motion/accessibility behavior.
- [x] Create a reusable GTRON web-refinement skill using the skill-creator workflow, including project audit, safe UI edits, media/asset handling, testing, screenshots, and checkpoint delivery.
- [x] Validate the new skill and save a checkpoint for the tooltip update.

## Transparent logo repair and bug sweep
- [x] Restore the transparent GTRON logo in the header and verify every hero logo reference loads correctly.
- [x] Restore transparent logo rendering for the verified storefront brand consumers: header, wall, TV screen, quality mark, service contact, and footer.
- [x] Review recent browser/network logs and fix the reproducible broken-logo regression without changing catalogue data; no additional storefront errors were present in the reviewed logs.
- [x] Validate desktop/mobile screenshots, hero interactions, the existing dialog-close implementation and URL-cleanup helper coverage, TypeScript, and Vitest after the logo repair.
- [x] Complete and validate the reusable GTRON web-refinement skill package.

## Hero asset repair follow-up
- [x] Restore the Home hero background illustration with a verified stable asset URL and reliable full-cover image rendering.
- [x] Remove the candle markup, state, styles, and related animation from the Home hero.
- [x] Repair the GTRON logo references and verify header, wall, TV, footer, and service-logo rendering with the uploaded transparent asset.
- [x] Check asset loading errors and verify responsive hero rendering on desktop and mobile.
- [x] Run TypeScript and Vitest, capture verification screenshots, and save a new checkpoint.

## Live deployment mismatch investigation
- [x] Compare the live public deployment against the current local preview and identify the stale service-worker cache as the deployment mismatch.
- [x] Inspect live asset responses and browser/network behavior for the hero illustration and GTRON logo consumers.
- [x] Apply the smallest root-cause fix: version the PWA cache, use network-first navigation/app assets, and call registration.update().
- [x] Verify the actual public URL after publishing; live desktop rendering now shows the repaired illustration, transparent branding, and no candle, with TypeScript and 23 Vitest tests passing.

## Hero and category spacing refinements
- [x] Reduce the supplied hero bulb size on desktop and mobile without losing its tap target.
- [x] Add a subtle glow/pulse animation when the bulb is tapped, respecting reduced-motion preferences.
- [x] Add consistent visual breathing space or dividers between catalogue category sections.

## Latest APK rebuild
- [x] Build a new Android APK containing the latest web refinements.
- [x] Sign the APK with the established GTRON release key and verify package integrity.
- [x] Deliver the verified APK to the user.

## APK-only launcher icon update
- [x] Replace Android launcher icon resources with the supplied GTRON logo only; keep website branding unchanged.
- [x] Rebuild, sign, verify, and deliver the APK with the updated launcher icon.

## Startup and desktop logo refinement
- [x] Reduce app/PWA startup loading time without removing catalogue functionality.
- [x] Move the marked logo from position 1 to position 2 on desktop web only; preserve mobile, tablet, APK, and other logo placements.
- [x] Validate startup behavior, desktop-only logo placement, responsive isolation, tests, and save a release checkpoint.

## Android dark-mode regression
- [x] Diagnose why the APK still opens or remains dark instead of matching the web bulb-controlled theme.
- [x] Fix theme persistence, launch defaults, and bulb synchronization across the app/TWA.
- [x] Rebuild, sign, verify, checkpoint, and deliver the corrected APK.

## Latest APK regression report
- [x] Diagnose why the APK still opens in dark theme or ignores the web light-first behavior on the user’s physical device.
- [x] Fix APK theme reset/persistence and ensure bulb theme control remains synchronized with the web.
- [x] Diagnose and reduce the APK’s slow startup/loading delay without removing catalogue functionality.
- [x] Rebuild, sign, verify, checkpoint, and deliver the corrected APK release.


## Video-confirmed APK dark-theme regression
- [x] Analyze IMG_0055.MOV to identify the exact launch and persistence behavior.
- [x] Fix the remaining APK dark-theme regression confirmed by the video without breaking bulb-controlled persistence.
- [x] Rebuild, sign, verify, checkpoint, and deliver the corrected APK from the video-confirmed fix.


## Portable project handoff
- [x] Prepare a safe GTRON source ZIP for continuation from another project ID.
- [x] Exclude secrets, local environment files, keystores, dependency folders, caches, and generated build artifacts.
- [x] Include a handoff README with setup, database, secrets, and APK build guidance.
- [x] Validate and deliver the ZIP archive.


## Complete portable handoff scope
- [x] Include all project source, catalogue/database definitions, PWA, Android source, tests, current fixes, and setup documentation in the ZIP.
- [x] Exclude secrets, private signing keys, dependency folders, caches, and generated build outputs, with the signed release APK included as an intentional handoff artifact.

## Enhanced new-ID transfer package
- [ ] Add portable configuration templates and a catalogue-data backup to the transfer ZIP.
- [ ] Add a clear automatic-setup guide that separates generated project setup from required new-ID credentials.
- [ ] Rebuild and validate the enhanced ZIP for a new project-ID import.
