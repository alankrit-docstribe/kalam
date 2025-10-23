import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access_token");

    if (!accessToken) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const apiUrl = process.env.NEXT_PUBLIC_APP_URL;

    if (!apiUrl) {
      return NextResponse.json(
        { error: "API URL not configured" },
        { status: 500 }
      );
    }

    // Call the /auth/me endpoint to get current user data
    const response = await fetch(`${apiUrl}/auth/me`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken.value}`,
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Invalid session" },
        { status: 401 }
      );
    }

    const userData = await response.json();

    // The backend returns user data with fields: id, email, first_name, last_name,
    // phone, is_active, role, department, permissions, last_login, login_count,
    // fcm_token, created_at, config_data, client

    // Extract config_data if available
    const config = userData.config_data || {};

    // Convert feature_flags from object to array if present
    const featureFlags = config.feature_flags
      ? Object.entries(config.feature_flags)
          .filter(([_, value]) => value === true)
          .map(([key]) => key)
      : [];

    return NextResponse.json(
      {
        user: {
          ...userData,
          permissions: userData.permissions || [],
          client: userData.client || config.client || "",
          centers: userData.centers || [],
          feature_flags: featureFlags,
          workflows_enabled: config.workflows_enabled,
          verification_fields: config.verification_fields,
          upload_form_fields: config.upload_form_fields,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Session check error:", error);
    return NextResponse.json(
      { error: "Session check failed" },
      { status: 500 }
    );
  }
}
