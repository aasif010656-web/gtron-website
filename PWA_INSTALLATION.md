# GTRON Web-App Installation

The GTRON catalogue exposes a standard web-app manifest at `/manifest.webmanifest` and registers `/sw.js` so modern browsers can offer an install or **Add to Home Screen** action.

| Platform | How to install | Result |
| --- | --- | --- |
| Android Chrome | Open the public GTRON site, then use the browser menu and choose **Install app** or **Add to Home screen**. | A standalone **GTRON** shortcut using the transparent red G mark. |
| iPhone Safari | Open the public GTRON site, use **Share**, then choose **Add to Home Screen**. | A home-screen **GTRON** shortcut using the supplied transparent icon. |

The icon files are managed outside the application source and referenced through durable storage URLs:

- `/manus-storage/gtron-icon-180_64094cfb.png` for iPhone home screens.
- `/manus-storage/gtron-icon-192_ea086d4d.png` for standard Android icons.
- `/manus-storage/gtron-icon-512_5a6a54f5.png` for high-resolution Android icons.
