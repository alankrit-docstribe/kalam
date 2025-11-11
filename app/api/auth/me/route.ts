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

    const backendResponse = await response.json();

    // Debug: Log what backend returns
    // console.log("[/api/auth/me] Backend response:", JSON.stringify(backendResponse, null, 2));

    // New structure: backend returns { success, message, data: { user, token, permissions, config_data, workflows } }
    if (backendResponse.success && backendResponse.data) {
      const { user, permissions, config_data, workflows } = backendResponse.data;

      const featureFlags = Object.entries(config_data?.feature_flags || {})
        .filter(([, value]) => value === true)
        .map(([key]) => key);

      // console.log("[/api/auth/me] Workflows from backend:", workflows);

      return NextResponse.json(
        {
          success: true,
          data: {
            user: {
              id: user.id,
              email: user.email,
              first_name: user.first_name,
              last_name: user.last_name,
              role: user.role,
              is_active: user.is_active,
              phone: user.phone,
              last_login: backendResponse.data.last_login,
              login_count: backendResponse.data.login_count,
            },
            permissions: permissions || [],
            client: config_data?.client || "",
            centers: backendResponse.data.centers || [],
            feature_flags: featureFlags,
            workflows: workflows || [],
            config_data: config_data ?? null,
          },
        },
        { status: 200 }
      );
    }

    // Fallback for unexpected response structure
    return NextResponse.json(
      { success: false, error: "Invalid response from backend" },
      { status: 500 }
    );
  } catch (error) {
    console.error("Session check error:", error);
    return NextResponse.json(
      { success: false, error: "Session check failed" },
      { status: 500 }
    );
  }
}
