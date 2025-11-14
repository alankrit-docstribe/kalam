import { NextResponse } from "next/server";
import { fetchWithRefresh, setRefreshedTokens } from "@/lib/utils/server-fetch";

export const dynamic = "force-dynamic"; // do not statically cache

export async function GET(request: Request) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_APP_URL;

    if (!apiUrl) {
      console.error("[Analytics API] API URL not configured");
      return NextResponse.json(
        { error: "API URL not configured" },
        { status: 500 }
      );
    }

    // Extract query parameters from request URL
    const { searchParams } = new URL(request.url);
    const fromDate = searchParams.get("from_date");
    const toDate = searchParams.get("to_date");

    // Validate required parameters
    if (!fromDate || !toDate) {
      return NextResponse.json(
        { error: "from_date and to_date are required parameters" },
        { status: 400 }
      );
    }

    // Build backend URL with query parameters
    const backendUrl = `${apiUrl}/gynae/dashboard?from_date=${fromDate}&to_date=${toDate}`;

    console.log("[Analytics API] Calling backend:", backendUrl);

    const upstream = await fetchWithRefresh(backendUrl, {
      method: "GET",
      headers: {
        accept: "application/json",
      },
    });

    console.log(
      "[Analytics API] Backend response status:",
      upstream.status
    );

    const data = await upstream.json().catch(() => ({}));

    if (!upstream.ok) {
      console.error("[Analytics API] Backend returned error:", {
        status: upstream.status,
        data: data,
      });
      return NextResponse.json(
        {
          error: data.message || "Failed to fetch analytics data",
          ...data,
        },
        { status: upstream.status }
      );
    }

    console.log("[Analytics API] Fetch successful");

    const response = NextResponse.json(data, { status: upstream.status });
    return setRefreshedTokens(response, upstream);
  } catch (err) {
    console.error("[Analytics API] Error:", err);
    return NextResponse.json(
      {
        message: "Failed to fetch analytics data",
        error: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 502 }
    );
  }
}
