import { NextResponse } from "next/server";
import { fetchWithRefresh, setRefreshedTokens } from "@/lib/utils/server-fetch";

export async function POST(request: Request) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_APP_URL;
    if (!apiUrl) {
      console.error("[Call History API] API URL not configured");
      return NextResponse.json(
        { error: "API URL not configured" },
        { status: 500 }
      );
    }

    // Parse request body
    const body = await request.json();

    const backendUrl = `${apiUrl}/call_history`;

    const response = await fetchWithRefresh(backendUrl, {
      method: "POST",
      body: body,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.message || "Failed to create call history", ...data },
        { status: response.status }
      );
    }

    const nextResponse = NextResponse.json({ success: true, ...data }, { status: 200 });
    return setRefreshedTokens(nextResponse, response);
  } catch (error) {
    console.error("[Call History API] Error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_APP_URL;
    if (!apiUrl) {
      console.error("[Call History API] API URL not configured");
      return NextResponse.json(
        { error: "API URL not configured" },
        { status: 500 }
      );
    }

    // Forward query params (e.g., patient_id, page, page_size)
    const { searchParams } = new URL(request.url);
    const qs = searchParams.toString();
    const backendUrl = `${apiUrl}/call_history${qs ? `?${qs}` : ""}`;

    const response = await fetchWithRefresh(backendUrl, {
      method: "GET",
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.message || "Failed to fetch call history", ...data },
        { status: response.status }
      );
    }

    const nextResponse = NextResponse.json({ success: true, ...data }, { status: 200 });
    return setRefreshedTokens(nextResponse, response);
  } catch (error) {
    console.error("[Call History API] Error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
