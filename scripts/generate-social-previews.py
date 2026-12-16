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

# The floating WhatsApp button uses this shared collage for product page shares.
representatives = []
for collection in collections:
    representative = next((p for p in products if p["collection"] == collection["id"]), None)
    if representative:
        representatives.append(representative)

collage = Image.new("RGB", CANVAS, BACKGROUND)
draw = ImageDraw.Draw(collage)
draw.text((40, 24), "Explore Petra Steel Door Designs", font=font("DejaVuSans-Bold.ttf", 34), fill=INK)
tile_width, tile_top, tile_height, gap = 270, 95, 510, 18
for index, product in enumerate(representatives[:4]):
    x = 30 + index * (tile_width + gap)
    draw.rounded_rectangle((x, tile_top, x + tile_width, tile_top + tile_height), radius=10, fill=(255, 255, 255))
    source = Image.open(PUBLIC / unquote(product["image"].lstrip("/"))).convert("RGBA")
    source.thumbnail((230, 420), Image.Resampling.LANCZOS)
    panel = Image.new("RGBA", (230, 420), (255, 255, 255, 0))
    panel.alpha_composite(source, ((230 - source.width) // 2, (420 - source.height) // 2))
    collage.paste(panel.convert("RGB"), (x + 20, tile_top + 16))
    name = product["name"]
    name_font = font("DejaVuSans-Bold.ttf", 19)
    name_width = draw.textbbox((0, 0), name, font=name_font)[2]
    draw.text((x + (tile_width - name_width) / 2, tile_top + 448), name, font=name_font, fill=INK)

(OUTPUT / "whatsapp-products.jpg").parent.mkdir(parents=True, exist_ok=True)
collage.save(OUTPUT / "whatsapp-products.jpg", "JPEG", quality=82, optimize=True, progressive=True)

print(f"Generated {len(collections)} collection, {len(products)} product, and one WhatsApp collage preview in {OUTPUT}")
