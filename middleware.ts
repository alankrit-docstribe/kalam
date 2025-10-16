import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const res = NextResponse.next();
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  // add CSP later when routes settle

  // Check if user has access token (new auth system)
  const accessToken = request.cookies.get("access_token")?.value;
  const isAuthenticated = !!accessToken;

  // Redirect to home page if already logged in and trying to access login
  if (request.nextUrl.pathname === "/login" && isAuthenticated) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Add more protected route logic here as needed
  // Example:
  // if (request.nextUrl.pathname.startsWith("/protected-route")) {
  //   if (!isAuthenticated) {
  //     return NextResponse.redirect(new URL("/login", request.url));
  //   }
  // }

  return res;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|images).*)"],
};
