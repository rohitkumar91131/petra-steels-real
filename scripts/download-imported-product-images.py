#!/usr/bin/env python3
"""Download all images referenced by data/new-products.json into public/."""

import hashlib
import json
import mimetypes
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA_FILE = ROOT / "data/new-products.json"
PUBLIC_DIR = ROOT / "public/product-import"
MANIFEST_FILE = ROOT / "data/imported-product-images.json"
ALLOWED_HOST = "www.petradoor.com"


def image_urls(product: dict) -> list[str]:
    return list(dict.fromkeys(
        url for url in [product.get("main_image_url"), *(product.get("image_urls") or [])] if url
    ))


def local_path(url: str) -> Path:
    parsed = urllib.parse.urlparse(url)
    if parsed.scheme != "https" or parsed.hostname != ALLOWED_HOST:
        raise ValueError(f"Unexpected product image host: {url}")
    suffix = Path(urllib.parse.unquote(parsed.path)).suffix.lower()
    if suffix not in {".jpg", ".jpeg", ".png", ".webp", ".avif"}:
        suffix = mimetypes.guess_extension("image/webp") or ".webp"
    digest = hashlib.sha256(url.encode("utf-8")).hexdigest()[:20]
    return PUBLIC_DIR / f"{digest}{suffix}"


def download(url: str) -> tuple[str, Path]:
    output = local_path(url)
    if output.is_file() and output.stat().st_size > 0:
        return url, output
    request = urllib.request.Request(url, headers={"User-Agent": "PetraProductApprovalImageImporter/1.0"})
    try:
        with urllib.request.urlopen(request, timeout=40) as response:
            content_type = response.headers.get_content_type()
            if not content_type.startswith("image/"):
                raise ValueError(f"Non-image response ({content_type}) for {url}")
            data = response.read()
    except urllib.error.URLError as error:
        raise RuntimeError(f"Could not download {url}: {error}") from error
    if not data:
        raise ValueError(f"Empty image response: {url}")
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_bytes(data)
    return url, output


def main() -> None:
    source = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    products = source["products"]
    all_urls = list(dict.fromkeys(url for product in products for url in image_urls(product)))
    downloaded: dict[str, Path] = {}
    failures: list[str] = []

    with ThreadPoolExecutor(max_workers=8) as pool:
        futures = {pool.submit(download, url): url for url in all_urls}
        for future in as_completed(futures):
            url = futures[future]
            try:
                downloaded[url] = future.result()[1]
            except Exception as error:  # Report all failed images in one run.
                failures.append(str(error))

    manifest = {}
    for product in products:
        manifest[str(product["id"])] = {
            "images": ["/" + downloaded[url].relative_to(ROOT / "public").as_posix() for url in image_urls(product) if url in downloaded],
        }

    MANIFEST_FILE.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Downloaded {len(downloaded)} unique images for {len(products)} products.")
    print(f"Image files: {sum(path.stat().st_size for path in downloaded.values()) / (1024 * 1024):.1f} MiB")
    print(f"Manifest: {MANIFEST_FILE}")
    if failures:
        raise RuntimeError("Some images failed to download:\n" + "\n".join(failures))


if __name__ == "__main__":
    main()
