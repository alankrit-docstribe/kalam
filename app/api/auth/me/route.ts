import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access_token");

    if (!accessToken) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    const apiUrl = process.env.NEXT_PUBLIC_APP_URL;

    if (!apiUrl) {
      return NextResponse.json(
        { success: false, error: "API URL not configured" },
        { status: 500 }
      );
    }

    const response = await fetch(`${apiUrl}/auth/me`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken.value}`,
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { success: false, error: "Invalid session" },
        { status: 401 }
      );
    }

    const userData = await response.json();
    const config = userData.config_data || {};

    // Debug: Log what backend returns
    console.log("[/api/auth/me] Backend userData:", JSON.stringify(userData, null, 2));
    console.log("[/api/auth/me] Workflows from backend:", userData.workflows);

    const featureFlags = Object.entries(config?.feature_flags || {})
      .filter(([, value]) => value === true)
      .map(([key]) => key);

    return NextResponse.json(
      {
        success: true,
        user: {
          user: {
            id: userData.id,
            email: userData.email,
            first_name: userData.first_name,
            last_name: userData.last_name,
            role: userData.role,
            is_active: userData.is_active,
            phone: userData.phone,
            last_login: userData.last_login,
            login_count: userData.login_count,
          },
          permissions: userData.permissions || [],
          client: config?.client || "",
          centers: userData.centers || [],
          feature_flags: featureFlags,
          workflows: userData.workflows || [],
          config_data: config ?? null,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Session check error:", error);
    return NextResponse.json(
      { success: false, error: "Session check failed" },
      { status: 500 }
    );
  }
}
