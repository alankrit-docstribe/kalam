import { NextResponse } from "next/server";
import { cookies } from "next/headers";

/**
 * POST /api/schedules
 * Creates a new schedule for a patient
 */
export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access_token")?.value;

    if (!accessToken) {
      return NextResponse.json(
        { error: "Unauthorized - No access token found" },
        { status: 401 }
      );
    }

    const apiUrl = process.env.NEXT_PUBLIC_APP_URL;
    if (!apiUrl) {
      console.error("[Schedules API] API URL not configured");
      return NextResponse.json(
        { error: "API URL not configured" },
        { status: 500 }
      );
    }

    // Parse request body
    const body = await request.json();

    // console.log("[Schedules API] Creating schedule:", body);

    const backendUrl = `${apiUrl}/schedules`;

    const response = await fetch(backendUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error(
        `[Schedules API] Failed to create schedule:`,
        response.status,
        data
      );
      return NextResponse.json(
        data || { error: "Failed to create schedule" },
        { status: response.status }
      );
    }

    // console.log("[Schedules API] Schedule created successfully:", data);

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("[Schedules API] Error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
