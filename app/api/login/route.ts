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
          success: false,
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
          success: false,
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
          ...data,
          success: false,
          error: data.message || "Login failed",
        },
        { status: response.status }
      );
    }

    console.log("[Login API] Login successful for:", email);

    // Extract tokens from response
    const { access_token, refresh_token, expires_in } = data.data.token;

    const config = data.data.config_data;

    // Debug: Log what backend returns
    console.log("[/api/login] Backend data.data:", JSON.stringify(data.data, null, 2));
    console.log("[/api/login] Workflows from backend:", data.data.workflows);

    const featureFlags = Object.entries(config?.feature_flags || {})
      .filter(([, value]) => value === true)
      .map(([key]) => key);

    const res = NextResponse.json(
      {
        success: true,
        data: {
          user: data.data.user,
          permissions: data.data.permissions ?? [],
          client: config?.client ?? "",
          centers: data.data.centers ?? [],
          feature_flags: featureFlags,
          workflows: data.data.workflows ?? [],
          config_data: config ?? null,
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
        success: false,
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
