import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic"; // do not statically cache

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
      console.error("[Task Summary API] API URL not configured");
      return NextResponse.json(
        { error: "API URL not configured" },
        { status: 500 }
      );
    }

    // Forward query params (e.g., workflow)
    const { searchParams } = new URL(request.url);
    const qs = searchParams.toString();
    const backendUrl = `${apiUrl}/patients/task-summary${qs ? `?${qs}` : ""}`;

    // console.log("[Task Summary API] Fetching from:", backendUrl);

    const response = await fetch(backendUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
      },
      cache: "no-store",
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error("[Task Summary API] Backend error:", data);
      return NextResponse.json(
        { error: data?.message || "Failed to fetch task summary", ...data },
        { status: response.status }
      );
    }

    // console.log("[Task Summary API] Success:", data);
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("[Task Summary API] Error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
