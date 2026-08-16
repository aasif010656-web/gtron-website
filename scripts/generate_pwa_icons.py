from pathlib import Path
from PIL import Image

SOURCE = Path("/home/ubuntu/upload/IMG_7296.PNG")
OUTPUT = Path("/home/ubuntu/webdev-static-assets/gtron-pwa-icons")


def visible_mask(image: Image.Image) -> Image.Image:
    rgba = image.convert("RGBA")
    pixels = rgba.load()
    for y in range(rgba.height):
        for x in range(rgba.width):
            red, green, blue, alpha = pixels[x, y]
            if alpha == 0 or (red < 12 and green < 12 and blue < 12):
                pixels[x, y] = (0, 0, 0, 0)
    return rgba


def first_mark_box(image: Image.Image) -> tuple[int, int, int, int]:
    alpha = image.getchannel("A")
    rows = []
    for y in range(alpha.height):
        has_pixels = alpha.crop((0, y, alpha.width, y + 1)).getbbox() is not None
        if has_pixels:
            rows.append(y)
    if not rows:
        raise ValueError("No visible logo pixels found")

    groups = []
    start = previous = rows[0]
    for row in rows[1:]:
        if row - previous > 40:
            groups.append((start, previous + 1))
            start = row
        previous = row
    groups.append((start, previous + 1))
    top, bottom = groups[0]
    return image.crop((0, top, image.width, bottom)).getbbox()[:2] + (image.crop((0, top, image.width, bottom)).getbbox()[2], bottom)


def make_icon(mark: Image.Image, size: int) -> Image.Image:
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    target = int(size * 0.72)
    scale = min(target / mark.width, target / mark.height)
    resized = mark.resize((round(mark.width * scale), round(mark.height * scale)), Image.Resampling.LANCZOS)
    position = ((size - resized.width) // 2, (size - resized.height) // 2)
    canvas.alpha_composite(resized, position)
    return canvas


def main() -> None:
    OUTPUT.mkdir(parents=True, exist_ok=True)
    logo = visible_mask(Image.open(SOURCE))
    left, top, right, bottom = first_mark_box(logo)
    mark = logo.crop((left, top, right, bottom))

    for size in (180, 192, 512):
        make_icon(mark, size).save(OUTPUT / f"gtron-icon-{size}.png", "PNG", optimize=True)


if __name__ == "__main__":
    main()
