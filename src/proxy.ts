import { NextResponse, type NextRequest } from "next/server";
import { LANG_COOKIE, defaultLocale, hasLocale } from "@/i18n";

// Sends a bare URL to /en/... or /hi/... (brief L-03, L-05).
// Order: remembered choice, then browser language, then English.
function pick(req: NextRequest) {
  const saved = req.cookies.get(LANG_COOKIE)?.value;
  if (saved && hasLocale(saved)) return saved;
  const accept = req.headers.get("accept-language") ?? "";
  const first = accept.split(",")[0]?.trim().toLowerCase() ?? "";
  if (first.startsWith("hi")) return "hi";
  return defaultLocale;
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const seg = pathname.split("/")[1] ?? "";
  if (hasLocale(seg)) return;
  req.nextUrl.pathname = `/${pick(req)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(req.nextUrl);
}

export const config = {
  matcher: ["/((?!_next|photos|brand|icon|favicon|.*\\..*).*)"],
};
