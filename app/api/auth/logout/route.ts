import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST() {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access_token");

    // Optionally call backend logout endpoint
    if (accessToken) {
      const apiUrl = process.env.NEXT_PUBLIC_APP_URL;

      if (apiUrl) {
        try {
          await fetch(`${apiUrl}/auth/logout`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken.value}`,
            },
          });
        } catch (error) {
          // Continue with logout even if backend call fails
          console.error("Backend logout failed:", error);
        }
      }
    }

    // Create response
    const res = NextResponse.json(
      { success: true, message: "Logged out successfully" },
      { status: 200 }
    );

    // Clear cookies
    res.cookies.delete("access_token");
    res.cookies.delete("refresh_token");
    res.cookies.delete("auth-storage"); // Clear old Zustand cookie if it exists

    return res;
  } catch (error) {
    console.error("Logout error:", error);
    return NextResponse.json(
      {
        error: "Logout failed",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
