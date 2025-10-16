import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const res = NextResponse.next();
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  // add CSP later when routes settle

  // Check if user has access token (new auth system)
  const accessToken = request.cookies.get("access_token")?.value;
  const isAuthenticated = !!accessToken;

  const { pathname } = request.nextUrl;

  // Public routes that don't require authentication
  const publicRoutes = ["/login", "/403", "/404"];
  const isPublicRoute = publicRoutes.some(route => pathname === route || pathname.startsWith(route));

  // Redirect to login if trying to access protected route without authentication
  if (!isAuthenticated && !isPublicRoute && !pathname.startsWith("/api")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Redirect to upload-prescription if already logged in and trying to access login
  if (pathname === "/login" && isAuthenticated) {
    return NextResponse.redirect(new URL("/upload-prescription", request.url));
  }

  // Redirect root to upload-prescription if authenticated
  if (pathname === "/" && isAuthenticated) {
    return NextResponse.redirect(new URL("/upload-prescription", request.url));
  }

  return res;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|images).*)"],
};
