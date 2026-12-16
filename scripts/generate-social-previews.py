#!/usr/bin/env python3
"""Generate compact, page-specific Open Graph images for WhatsApp previews."""

import json
from pathlib import Path
from urllib.parse import unquote

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
OUTPUT = PUBLIC / "og"
CANVAS = (1200, 630)
BACKGROUND = (247, 245, 241)
INK = (35, 35, 35)
MUTED = (105, 100, 93)
ACCENT = (151, 112, 58)
FONT_DIR = Path("/usr/share/fonts/truetype/dejavu")


def font(name: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(FONT_DIR / name), size)


def wrap(draw: ImageDraw.ImageDraw, text: str, face: ImageFont.FreeTypeFont, width: int) -> list[str]:
    lines: list[str] = []
    current = ""
    for word in text.split():
        candidate = f"{current} {word}".strip()
        if current and draw.textbbox((0, 0), candidate, font=face)[2] > width:
            lines.append(current)
            current = word
        else:
            current = candidate
    if current:
        lines.append(current)
    return lines


def make_card(image_path: str, output_path: Path, title: str, detail: str, label: str) -> None:
    source_path = PUBLIC / unquote(image_path.lstrip("/"))
    if not source_path.is_file():
        raise FileNotFoundError(f"Missing preview source image: {source_path}")

    card = Image.new("RGB", CANVAS, BACKGROUND)
    draw = ImageDraw.Draw(card)
    panel = Image.new("RGBA", (500, 570), (255, 255, 255, 255))
    product = Image.open(source_path).convert("RGBA")
    product.thumbnail((450, 530), Image.Resampling.LANCZOS)
    panel.alpha_composite(product, ((500 - product.width) // 2, (570 - product.height) // 2))
    card.paste(panel.convert("RGB"), (30, 30))

    x, y, text_width = 580, 190, 560
    draw.text((x, y), "PETRA STEEL DOOR", font=font("DejaVuSans-Bold.ttf", 20), fill=ACCENT)
    draw.rounded_rectangle((x, y + 42, x + 72, y + 47), radius=2, fill=ACCENT)
    y += 88
    title_font = font("DejaVuSans-Bold.ttf", 48)
    for line in wrap(draw, title, title_font, text_width)[:2]:
        draw.text((x, y), line, font=title_font, fill=INK)
        y += 60
    y += 14
    detail_font = font("DejaVuSans.ttf", 25)
    for line in wrap(draw, detail, detail_font, text_width)[:4]:
        draw.text((x, y), line, font=detail_font, fill=MUTED)
        y += 38
    draw.text((x, 555), label.upper(), font=font("DejaVuSans-Bold.ttf", 16), fill=ACCENT)

    output_path.parent.mkdir(parents=True, exist_ok=True)
    card.save(output_path, "JPEG", quality=82, optimize=True, progressive=True)


collections = json.loads((ROOT / "data/collection.json").read_text())["collections"]
products = json.loads((ROOT / "data/product.json").read_text())["products"]

for item in collections:
    make_card(
        item["coverImage"], OUTPUT / "collections" / f"{item['id']}.jpg",
        item["name"], item.get("tagline") or item["description"], "Petra Steel Door Collection",
    )

for item in products:
    collection_name = item.get("collection_name", "Petra Steel Door")
    model = item.get("model", "")
    make_card(
        item["image"], OUTPUT / "products" / f"{item['slug']}.jpg",
        item["name"], f"{collection_name} · Model {model}", "Petra Steel Door Product",
    )

print(f"Generated {len(collections)} collection and {len(products)} product preview images in {OUTPUT}")
