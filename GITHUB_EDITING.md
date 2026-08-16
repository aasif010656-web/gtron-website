# Editing GTRON from GitHub and Other Platforms

The complete GTRON website source is mirrored to [aasif010656-web/gtron-website](https://github.com/aasif010656-web/gtron-website) on the `main` branch. You can clone that repository in GitHub Codespaces, VS Code, Cursor, or another Node.js development environment.

```bash
git clone https://github.com/aasif010656-web/gtron-website.git
cd gtron-website
pnpm install
pnpm dev
```

Use the GTRON admin console for daily catalogue operations such as adding products, changing product images, descriptions, specifications, prices, categories, and visibility. Source-code editing is best for layout, branding, navigation, page content, and new features.

## Synchronizing changes

| Where a change is made | How it reaches the other place |
| --- | --- |
| GitHub or another code editor | Commit and push to `main`, then bring the change into the managed GTRON project before publishing. |
| Managed GTRON project | Save a checkpoint, then push the updated `main` branch to the `github` remote. |
| GTRON admin console | Product data is stored in the live database; it is intentionally separate from source code and remains available after code changes. |

> Do not commit secrets, `.env` files, or administrator credentials. The managed project provides the required runtime secrets securely.
