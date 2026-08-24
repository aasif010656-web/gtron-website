# Firebase Compatibility Assessment for GTRON

## Current application shape

The GTRON catalogue is a React single-page application backed by an Express/tRPC server, MySQL product data, a signed administrator session, and managed object storage for product images. It is not a static-only website.

## Official Firebase findings

Firebase Hosting can deploy static web apps and PWAs, and it can route dynamic requests to Cloud Functions or Cloud Run. Firebase documents direct support for Express applications behind Hosting rewrites. Cloud Functions deployment for Node.js requires a Blaze billing-plan project. [Firebase Hosting](https://firebase.google.com/docs/hosting) [Hosting with Cloud Functions](https://firebase.google.com/docs/hosting/functions)

Firebase Authentication supports password-based sign-in and can be integrated with a custom backend. Cloud Storage for Firebase supports image uploads and access control through Firebase Authentication and Storage Security Rules. [Firebase Authentication](https://firebase.google.com/docs/auth) [Cloud Storage for Firebase](https://firebase.google.com/docs/storage)

## Recommended migration architecture

| Current component | Firebase replacement | Migration note |
| --- | --- | --- |
| React/Vite public website | Firebase Hosting | Deploy `dist/` and add a SPA rewrite. |
| Express/tRPC API | Cloud Functions for Firebase or Cloud Run | Re-route `/api/**` from Hosting to the backend. Keep server-side credential verification. |
| MySQL catalogue tables | Cloud Firestore | Export and transform categories/products to Firestore documents; replace Drizzle queries with Firestore Admin/SDK calls. |
| Managed image storage | Cloud Storage for Firebase | Migrate current product images and protect new uploads with Storage Security Rules. |
| Local credential session | Firebase Authentication with an administrator role claim | Replace signed app cookie with Firebase Auth ID-token verification on the backend. |

## Important conclusion

Firebase can host the full GTRON application, but it is a real code-and-data migration rather than a simple change of hosting. The current MySQL data, image references, authentication/session logic, and storage integration need planned conversion. The preferred first step is to select the exact existing Firebase project and confirm it uses the Blaze plan before deploying Cloud Functions or Cloud Run.
