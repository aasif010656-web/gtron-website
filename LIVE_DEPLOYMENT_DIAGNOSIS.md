# Live deployment diagnosis

Checked public URL: https://gtronprev-mhr7njgl.manus.space/

Observed on 2026-08-16: the live page loaded the older bundle `/assets/index-Bv8w1yw7.js`, showed the old gradient hero without the repaired illustration, and referenced old assets `/manus-storage/gtron-logo_32f11a1d.png` and `/manus-storage/gtron-mark_99ade86d.png`. The live browser had an active service worker at `/sw.js`, and the previous service worker used cache-first behavior for navigation/app assets. This can keep the old HTML and JS bundle visible after deployment. The local checked-out Home.tsx instead references `/manus-storage/gtron-hero-preview_ba7e1fbc.jpg`, `/manus-storage/gtron-mark_190a3e18.png`, and `/manus-storage/gtron-transparent-logo_11da8515.png`.

Likely root cause: stale service-worker cache and/or a deployment bundle not refreshed for returning visitors. A cache version bump to `gtron-pwa-shell-v4`, network-first fetch for navigations/scripts/styles/manifest, and `registration.update()` on window load were added for the next publish. Live verification is still required after publishing.
