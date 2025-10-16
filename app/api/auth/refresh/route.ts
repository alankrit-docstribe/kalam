import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST() {
  try {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get("refresh_token");

    if (!refreshToken) {
      return NextResponse.json(
        { error: "No refresh token found" },
        { status: 401 }
      );
    }

    const apiUrl = process.env.NEXT_PUBLIC_APP_URL;

    if (!apiUrl) {
      return NextResponse.json(
        { error: "API URL not configured" },
        { status: 500 }
      );
    }

    // Get access token for the Authorization header
    const accessToken = cookieStore.get("access_token");

    if (!accessToken) {
      return NextResponse.json(
        { error: "No access token found" },
        { status: 401 }
      );
    }

    // Call the refresh token endpoint
    // Backend expects: Authorization header with access token + refresh token in body
    const response = await fetch(`${apiUrl}/auth/refresh`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken.value}`,
      },
      body: JSON.stringify({
        refresh_token: refreshToken.value,
      }),
    });

    if (!response.ok) {
      // Refresh token is invalid or expired
      const res = NextResponse.json(
        { error: "Invalid refresh token" },
        { status: 401 }
      );

      // Clear cookies
      res.cookies.delete("access_token");
      res.cookies.delete("refresh_token");

      return res;
    }

    const data = await response.json();

    // Backend returns: { access_token, refresh_token, token_type, expires_in, user_id }
    const { access_token: new_access_token, refresh_token: new_refresh_token, expires_in } = data;

    const res = NextResponse.json(
      { success: true, message: "Token refreshed" },
      { status: 200 }
    );

    // Set new access token
    res.cookies.set("access_token", new_access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: expires_in,
      path: "/",
    });

    // Update refresh token if a new one is provided
    if (new_refresh_token) {
      res.cookies.set("refresh_token", new_refresh_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 30 * 24 * 60 * 60, // 30 days
        path: "/",
      });
    }

    return res;
  } catch (error) {
    console.error("Token refresh error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
