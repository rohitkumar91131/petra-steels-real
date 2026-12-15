# Brand introduction section

## Content

The three alternating introduction rows are configured in `brandIntroduction.items` in `data/lib.json`. Each item owns its heading parts, paragraph, CTA label and destination, desktop/mobile image paths, natural dimensions, image description, and desktop image side.

The banner art uses the files in `public/brand introduction ` (directory name has a trailing space). Desktop uses the square `d1`–`d3` images; mobile uses the wide `m1`–`m3` images.

## Layout and motion

- Desktop alternates text-left/image-right, image-left/text-right, then text-left/image-right.
- Mobile keeps text still and places it above its image. As each image enters the viewport, its frame grows from 72% to full available width in step with scrolling.
- On desktop, each row's left and right columns enter from their respective sides and settle into place.
- Both animation modes respect the user's reduced-motion preference.

Implementation lives in `app/components/BrandIntroduction.tsx`; its responsive styling is in `app/globals.css`.
