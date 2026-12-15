import { readFileSync } from "node:fs";
import { join } from "node:path";

export function getEnquiryButtonSvg() {
  const path = join(process.cwd(), "public", "enquiry button svg", "steel-enquire-button.svg");
  // The local SVG is rendered inline so the button can control its animation.
  return readFileSync(path, "utf8")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, "")
    .replace(/\s(?:role|aria-labelledby)="[^"]*"/g, "");
}
