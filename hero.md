# Hero slider

## Behavior

- The home page starts with a full-width image carousel. Each slide image is a clickable link.
- The carousel begins directly below the sticky navbar rather than sitting behind it.
- Desktop and mobile artwork are selected separately with a `<picture>` source; each keeps its supplied natural aspect ratio.
- Previous and next arrow controls appear only when there are multiple slides. With a single slide, autoplay, arrows, and track movement are disabled.
- Multiple slides advance automatically every five seconds and can also be changed manually. There is no play/pause control.
- Automatic movement is disabled for visitors who prefer reduced motion.

## Content

Slide paths, dimensions, alt text, and destinations live in the `hero.slides` array in `data/lib.json`. Assets currently live in `public/hero `; the directory name includes a trailing space, so its URL is encoded as `/hero%20/...` in the JSON.

The supplied banner art already contains its headline and call-to-action. The full image is therefore the link target, with descriptive alt text and an accessible link label in the data.
