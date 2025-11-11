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
      console.error("[Patient Search API] API URL not configured");
      return NextResponse.json(
        { error: "API URL not configured" },
        { status: 500 }
      );
    }

    // Extract search query parameters
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");
    const page = searchParams.get("page") || "1";
    const pageSize = searchParams.get("page_size") || "20";
    const workflow = searchParams.get("workflow");
    const bucket = searchParams.get("bucket");
    const actionType = searchParams.get("action_type");

    if (!query) {
      return NextResponse.json(
        { error: "Search query parameter 'q' is required" },
        { status: 400 }
      );
    }

    // Build query params
    const queryParams = new URLSearchParams({
      q: query,
      page,
      page_size: pageSize,
    });

    // Add optional filters
    if (workflow) queryParams.set("workflow", workflow);
    if (bucket) queryParams.set("bucket", bucket);
    if (actionType) queryParams.set("action_type", actionType);

    // Build backend URL with query params
    const backendUrl = `${apiUrl}/patients/search?${queryParams.toString()}`;

    // console.log("[Patient Search API] Fetching from:", backendUrl);

    const response = await fetch(backendUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error("[Patient Search API] Backend error:", data);
      return NextResponse.json(
        { error: data?.message || "Failed to search patients", ...data },
        { status: response.status }
      );
    }

    return NextResponse.json({ success: true, ...data }, { status: 200 });
  } catch (error) {
    console.error("[Patient Search API] Error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
