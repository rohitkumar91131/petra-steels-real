import type { Metadata } from "next";
import { resolveSiteOrigin } from "./site-origin.mjs";

export function getSiteOrigin(): string {
  return resolveSiteOrigin(process.env);
}

export function canonicalFor(path: string): Pick<Metadata, "alternates"> {
  return { alternates: { canonical: new URL(path, getSiteOrigin()).href } };
}
