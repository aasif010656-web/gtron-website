# Firebase Blaze pricing notes (researched 2026-08-16)

Sources:
- https://firebase.google.com/pricing
- https://cloud.google.com/firestore/pricing
- https://firebase.google.com/docs/storage/web/start

Official Firebase pricing page states Blaze is pay-as-you-go, includes Spark no-cost usage, and may provide $300 free credit if eligible. Costs vary by usage and location.

Relevant no-cost Blaze allowances listed by Firebase:
- Firestore Standard: 1 GiB stored data, 50,000 document reads/day, 20,000 writes/day, 20,000 deletes/day, and 10 GiB/month outbound transfer.
- Cloud Functions: up to 2 million invocations/month, 400K GB-seconds/month, 200K CPU-seconds/month, 5 GB/month outbound networking, and 120 Cloud Build minutes/day before applicable charges.
- Cloud Storage default legacy appspot.com bucket: up to 5 GB stored, 1 GB/day downloaded, 20K upload operations/day, and 50K download operations/day before charges. New firebasestorage.app buckets have no-cost quotas only in us-central1, us-west1, and us-east1 according to the Firebase pricing page.
- Firebase Hosting: 10 GB storage and 360 MB/day data transfer no-cost on Blaze, then listed overage prices apply.
- Authentication other than phone authentication: up to 50K monthly active users without charge; phone auth is billed per SMS.

Example overage prices shown in official pages include Firestore reads $0.03 per 100,000 documents, writes $0.09 per 100,000, deletes $0.01 per 100,000; Cloud Functions invocations $0.40 per million after allowance and outbound networking $0.12/GB after allowance. Cloud Storage pricing depends on bucket type/location; the legacy appspot.com figures list $0.026/GB-month stored and $0.12/GB downloaded after free allowance. These are examples, not a guaranteed monthly bill.

Firebase Storage web setup documentation explicitly requires the Blaze plan and recommends budget alerts and usage monitoring. A small catalogue with 78 products and modest traffic may remain at or near no-cost usage, but actual billing is usage-based and cannot be guaranteed.
