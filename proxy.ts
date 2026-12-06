import { NextResponse, type NextRequest } from "next/server";

/*
 * Quick checks before rendering: admin pages need the staff cookie, the buyer's account and the checkout the buyer
 * cookie; without it, go straight to the matching login page, keeping the page asked for in ?next=. These are only
 * shortcuts: the real check is the API, which validates the token on every call.
 * The stock is open to every visitor wherever they are (owner decision, 2026-12-04): no country checks here.
 */
const PUBLIC_ADMIN_PATHS = ["/admin/login", "/admin/session-ended"];
const PUBLIC_ACCOUNT_PATHS = ["/account/session-ended"];

const matches = (pathname: string, base: string) => pathname === base || pathname.startsWith(base + "/");

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (matches(pathname, "/admin")) {
    if (PUBLIC_ADMIN_PATHS.includes(pathname) || request.cookies.has("pk_admin")) return NextResponse.next();
    const login = new URL("/admin/login", request.url);
    if (pathname !== "/admin") login.searchParams.set("next", pathname + search);
    return NextResponse.redirect(login);
  }

  if (PUBLIC_ACCOUNT_PATHS.includes(pathname) || request.cookies.has("pk_session")) return NextResponse.next();
  const login = new URL("/login", request.url);
  login.searchParams.set("next", pathname + search);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/account", "/account/:path*", "/checkout", "/checkout/:path*"],
};
