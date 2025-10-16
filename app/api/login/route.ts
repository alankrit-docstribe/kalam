import { NextResponse } from "next/server";
import type { LoginResponse } from "@/lib/types/auth.types";

export async function POST(request: Request) {
  try {
    // Parse the incoming request body
    const body = await request.json();
    const { email, password } = body;

    console.log("[Login API] Received login request for:", email);

    // Validate required fields
    if (!email || !password) {
      console.error("[Login API] Missing email or password");
      return NextResponse.json(
        {
          error: "Email and password are required",
        },
        { status: 400 }
      );
    }

    // Make request to the external API
    const apiUrl = process.env.NEXT_PUBLIC_APP_URL;

    if (!apiUrl) {
      console.error("[Login API] API URL not configured in environment variables");
      return NextResponse.json(
        {
          error: "API URL not configured",
        },
        { status: 500 }
      );
    }

    const backendUrl = `${apiUrl}/auth/login`;
    console.log("[Login API] Calling backend:", backendUrl);

    const response = await fetch(backendUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password,
      }),
    });

    console.log("[Login API] Backend response status:", response.status);

    const data: LoginResponse = await response.json();

    // Return the response from the external API
    if (!response.ok) {
      console.error("[Login API] Backend returned error:", {
        status: response.status,
        message: data.message,
        data: data,
      });
      return NextResponse.json(
        {
          error: data.message || "Login failed",
          ...data,
        },
        { status: response.status }
      );
    }

    console.log("[Login API] Login successful for:", email);

    // Extract tokens from response
    const { access_token, refresh_token, expires_in } = data.data.token;

    // Extract config_data
    const config = data.data.config_data;

    // Convert feature_flags from object to array
    const featureFlags = config.feature_flags
      ? Object.entries(config.feature_flags)
          .filter(([_, value]) => value === true)
          .map(([key]) => key)
      : [];

    // Create response with user session data (WITHOUT tokens)
    const userSession = {
      user: data.data.user,
      permissions: data.data.permissions,
      client: config.client,
      centers: [], // Not provided in response, set empty array
      feature_flags: featureFlags,
    };

    // Prepare response
    const res = NextResponse.json(
      {
        success: true,
        data: {
          ...userSession,
          workflows_enabled: config.workflows_enabled,
          verification_fields: config.verification_fields,
          upload_form_fields: config.upload_form_fields,
        },
      },
      { status: 200 }
    );

    // Set httpOnly cookies for tokens
    // Access token cookie
    res.cookies.set("access_token", access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: expires_in, // 1 hour (3600 seconds)
      path: "/",
    });

    // Refresh token cookie (longer expiration - 30 days)
    res.cookies.set("refresh_token", refresh_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60, // 30 days
      path: "/",
    });

    return res;
  } catch (error) {
    console.error("Login API error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
