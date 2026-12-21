#!/usr/bin/env python3
"""Erzeugt die Palabra-Icons & Favicons aus reinen geometrischen Formen.

Optional für die Entwicklung; die fertigen Icons liegen bereits unter
assets/icons/. Benötigt Pillow (nicht für die App-Laufzeit nötig):

    python3 -m pip install Pillow
    python3 scripts/create_icons.py
"""

from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "icons"

BRAND = (180, 72, 47, 255)
GOLD = (240, 195, 106, 255)
CREAM = (255, 248, 239, 255)
DEEP = (110, 42, 29, 255)

FAVICON_SVG = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="Palabra">
  <rect width="64" height="64" rx="19" fill="#B4482F"/>
  <circle cx="45" cy="19" r="6.5" fill="#F0C36A"/>
  <rect x="15" y="21.5" width="34.5" height="22.5" rx="6.4" fill="#FFF8EF"/>
  <path d="M29.5 41.5 28.8 52.5 39.5 43.2Z" fill="#FFF8EF"/>
  <path d="M21 29.6h15M21 35h10" stroke="#6E2A1D" stroke-width="3.1" stroke-linecap="round"/>
</svg>
"""


def draw_icon(size: int, *, rounded: bool = True, maskable: bool = False) -> Image.Image:
    """Zeichnet das Logo in 4-facher Auflösung und verkleinert hochwertig."""
    supersampled = size * 4
    scale = supersampled / 64.0
    image = Image.new("RGBA", (supersampled, supersampled), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)

    if rounded:
        draw.rounded_rectangle((0, 0, supersampled - 1, supersampled - 1), radius=19 * scale, fill=BRAND)
    else:
        draw.rectangle((0, 0, supersampled, supersampled), fill=BRAND)

    factor = 0.82 if maskable else 1.0

    def point(x: float, y: float) -> tuple[float, float]:
        if maskable:
            return ((32 + (x - 32) * factor) * scale, (32 + (y - 32) * factor) * scale)
        return (x * scale, y * scale)

    def rect(x0: float, y0: float, x1: float, y1: float) -> tuple[float, float, float, float]:
        a = point(x0, y0)
        b = point(x1, y1)
        return (a[0], a[1], b[0], b[1])

    # Sonne
    center_x, center_y = point(45, 19)
    radius = 6.5 * scale * factor
    draw.ellipse(
        (center_x - radius, center_y - radius, center_x + radius, center_y + radius),
        fill=GOLD,
    )

    # Sprechblase mit Schweif
    draw.rounded_rectangle(rect(15, 21.5, 49.5, 44), radius=6.4 * scale * factor, fill=CREAM)
    draw.polygon([point(29.5, 41.5), point(28.8, 52.5), point(39.5, 43.2)], fill=CREAM)

    # Zwei Textzeilen
    line_width = max(2, round(3.1 * scale * factor))
    for y, x_end in ((29.6, 36.0), (35.0, 31.0)):
        start = point(21, y)
        end = point(x_end, y)
        draw.line([start, end], fill=DEEP, width=line_width)
        cap = line_width / 2
        for px, py in (start, end):
            draw.ellipse((px - cap, py - cap, px + cap, py + cap), fill=DEEP)

    return image.resize((size, size), Image.Resampling.LANCZOS)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    draw_icon(192, rounded=True).save(OUT / "icon-192.png")
    draw_icon(512, rounded=True).save(OUT / "icon-512.png")
    draw_icon(512, rounded=False, maskable=True).save(OUT / "icon-maskable-512.png")
    draw_icon(180, rounded=False).save(OUT / "apple-touch-icon.png")
    draw_icon(32, rounded=True).save(OUT / "favicon-32.png")
    (OUT / "favicon.svg").write_text(FAVICON_SVG, encoding="utf-8", newline="\n")
    (OUT / "icon.svg").write_text(
        FAVICON_SVG.replace('width="64" height="64"', 'width="512" height="512"'),
        encoding="utf-8",
        newline="\n",
    )
    print("Icons erstellt:", ", ".join(sorted(path.name for path in OUT.glob("*.png"))))


if __name__ == "__main__":
    main()
