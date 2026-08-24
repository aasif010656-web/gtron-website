# Secure Configuration Checklist

Enter the following values only through the new project’s secure Secrets settings. This document intentionally contains no live values.

| Secret key | Purpose |
|---|---|
| `DATABASE_URL` | MySQL/TiDB catalogue database connection string. |
| `JWT_SECRET` | Session signing key for the server. |
| `GTRON_ADMIN_USERNAME` | Private administrator login ID. |
| `GTRON_ADMIN_PASSWORD` | Private administrator password. |
| `VITE_APP_ID` | Managed application identifier. |
| `OAUTH_SERVER_URL` | OAuth service base URL. |
| `VITE_OAUTH_PORTAL_URL` | OAuth portal address. |
| `BUILT_IN_FORGE_API_URL` | Managed built-in service API URL. |
| `BUILT_IN_FORGE_API_KEY` | Managed built-in service API credential. |
| `VITE_FRONTEND_FORGE_API_URL` | Frontend built-in service API URL. |
| `VITE_FRONTEND_FORGE_API_KEY` | Frontend built-in service credential. |
| `OWNER_OPEN_ID` | Project owner identifier. |
| `OWNER_NAME` | Project owner name. |

The managed platform typically supplies the application/OAuth/Forge values automatically for a new full-stack project. The database and GTRON administrator values must be restored by the owner through protected settings. Do not paste any real value into this ZIP, source file, chat, or repository.
