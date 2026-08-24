from pathlib import Path

import numpy as np
from PIL import Image

SOURCE = Path("/home/ubuntu/upload/WhatsAppImage2026-08-24at3.13.03PM.jpeg")
PUBLIC = Path("/home/ubuntu/gtron-website/client/public")
ANDROID = Path("/home/ubuntu/gtron-website/android-apk/app/src/main/res/mipmap-xxxhdpi")

image = Image.open(SOURCE).convert("RGB")
rgb = np.asarray(image).astype(np.float32)
redness = rgb[:, :, 0] - np.maximum(rgb[:, :, 1], rgb[:, :, 2])
alpha = np.clip((redness - 5.0) * (255.0 / 55.0), 0.0, 255.0)
alpha_u8 = alpha.astype(np.uint8)
rgba = np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), alpha_u8])
logo = Image.fromarray(rgba, mode="RGBA")
logo.save(PUBLIC / "gtron-logo-transparent.png", optimize=True)

# The upper mark is used for square favicon, PWA, and Android launcher icons.
top_alpha = alpha_u8[: int(alpha_u8.shape[0] * 0.68), :]
mask = Image.fromarray((top_alpha > 24).astype(np.uint8) * 255, mode="L")
bbox = mask.getbbox()
if bbox is None:
    raise RuntimeError("Could not detect the GTRON symbol in the supplied logo")
left, top, right, bottom = bbox
margin = 38
left = max(0, left - margin)
top = max(0, top - margin)
right = min(logo.width, right + margin)
bottom = min(logo.height, bottom + margin)
mark = logo.crop((left, top, right, bottom))
side = max(mark.width, mark.height)
square = Image.new("RGBA", (side, side), (0, 0, 0, 0))
square.alpha_composite(mark, ((side - mark.width) // 2, (side - mark.height) // 2))

for size, filename in ((180, "gtron-icon-180.png"), (192, "gtron-icon-192.png"), (512, "gtron-icon-512.png")):
    square.resize((size, size), Image.Resampling.LANCZOS).save(PUBLIC / filename, optimize=True)

square.resize((192, 192), Image.Resampling.LANCZOS).save(ANDROID / "ic_launcher.png", optimize=True)
print(f"Prepared transparent logo {logo.size} and mark crop {mark.size}; generated web and Android icons.")
