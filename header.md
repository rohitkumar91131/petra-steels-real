# Header implementation notes

## What was added

- A reusable responsive header is mounted from the root layout and appears across the app.
- The header is sticky, always uses a solid warm-white background, and keeps its height in the page layout so page content begins below the navbar.
- Its high stacking order keeps scrolling page content underneath the header.
- The mobile layout uses an accessible menu toggle and closes the menu after a navigation link is selected.
- Header labels and navigation destinations are read from the `data/lib.json` file.
- Header colors use the shared CSS custom properties in `app/globals.css`, so the component follows the app palette.
- Navigation links use 14px type with a 21px line height.
- GSAP animates the mobile navigation panel and icon. The toggle is borderless and switches between menu and close icons.
- The brand uses the supplied `/logo/logo.png` asset, sized responsively and rendered in charcoal to suit the light palette.
- The active page or section link receives a black background with white text. The Contact Us link has no border.
- Desktop navigation items and the search icon use one consistent gap; on mobile the search icon sits immediately to the left of the menu toggle. Mobile links use consistent row spacing, and search opens a closable dialog.

## Files

- `data/lib.json` — brand label, navigation links, menu labels, and contact link.
- `app/components/Header.tsx` — responsive menu, active link, and search dialog state.
- `app/layout.tsx` — renders the shared header before page content.
- `app/globals.css` — app palette tokens and shared header/page styling.
- `public/logo/logo.png` — brand logo displayed in the header.
- `package.json` — GSAP animation dependency.
- `design.md` — palette roles and guidance for using them across the app.

## Notes

Navigation destinations are placeholder section anchors until the corresponding site sections are added.
