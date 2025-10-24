import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET(request: Request) {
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
      console.error("[Patients API] API URL not configured");
      return NextResponse.json(
        { error: "API URL not configured" },
        { status: 500 }
      );
    }

    // Forward query params (e.g., page, page_size)
    const { searchParams } = new URL(request.url);
    const qs = searchParams.toString();
    const backendUrl = `${apiUrl}/patients${qs ? `?${qs}` : ""}`;

    const response = await fetch(backendUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
      },
      // do not forward cookies; backend auth via bearer
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      // Surface backend status with message
      return NextResponse.json(
        { error: data?.message || "Failed to fetch patients", ...data },
        { status: response.status }
      );
    }

    return NextResponse.json({ success: true, ...data }, { status: 200 });
  } catch (error) {
    console.error("[Patients API] Error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
