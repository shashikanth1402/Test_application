import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

// Routes that require authentication
const PROTECTED_PATHS = ["/dashboard", "/test/"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if any path segment after the locale is protected
  const pathWithoutLocale = pathname.replace(/^\/(en|kn)/, "");
  const isProtected = PROTECTED_PATHS.some((p) => pathWithoutLocale.startsWith(p));

  if (isProtected) {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    });

    if (!token) {
      const locale = pathname.match(/^\/(en|kn)/)?.[1] ?? "en";
      const loginUrl = new URL(`/${locale}/login`, request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Match all paths except _next/static, _next/image, favicon, api/auth
    "/((?!_next/static|_next/image|favicon.ico|api/auth).*)",
  ],
};
