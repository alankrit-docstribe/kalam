import { NextResponse } from "next/server";
import { fetchWithRefresh, setRefreshedTokens } from "@/lib/utils/server-fetch";

/**
 * POST /api/schedules
 * Creates a new schedule for a patient
 */
export async function POST(request: Request) {
  try {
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

    const backendUrl = `${apiUrl}/schedules`;

    const response = await fetchWithRefresh(backendUrl, {
      method: "POST",
      body: body,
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

    const nextResponse = NextResponse.json(data, { status: response.status });
    return setRefreshedTokens(nextResponse, response);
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
