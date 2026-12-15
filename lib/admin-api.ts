import { NextRequest, NextResponse } from "next/server";
import { ACCESS_COOKIE_NAME, authenticateAdminAccessToken } from "./admin-auth";

export const privateHeaders = { "Cache-Control": "private, no-store" };

export async function requireAdmin(request: NextRequest) {
  try {
    const session = await authenticateAdminAccessToken(request.cookies.get(ACCESS_COOKIE_NAME)?.value);
    if (session) return null;
    return NextResponse.json({ errorCode: "unauthorized" }, { status: 401, headers: privateHeaders });
  } catch {
    return NextResponse.json({ errorCode: "storage_unavailable" }, { status: 503, headers: privateHeaders });
  }
}

export function isSameOriginMutation(request: NextRequest) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  const fetchSite = request.headers.get("sec-fetch-site");
  if (!origin || !host || (fetchSite && fetchSite !== "same-origin")) return false;
  try {
    const url = new URL(origin);
    return (url.protocol === "https:" || url.protocol === "http:") && url.host === host;
  } catch {
    return false;
  }
}
