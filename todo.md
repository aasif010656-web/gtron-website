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
- [ ] Prepare the GTRON application for publishing and connect the requested custom domain gtronkw.com.
- [ ] Allow public visitors to open the deployed GTRON catalogue without a Manus login while keeping admin routes protected.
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
- [ ] Set site visibility to Public in Management UI → Settings → General → Visibility.
- [ ] Connect or purchase gtronkw.com in Management UI → Settings → Domains.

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
