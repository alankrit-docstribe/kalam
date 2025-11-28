import { NextResponse } from "next/server";
import { fetchWithRefresh, setRefreshedTokens } from "@/lib/utils/server-fetch";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("start_date");
    const endDate = searchParams.get("end_date");

    const apiUrl = process.env.NEXT_PUBLIC_APP_URL;
    if (!apiUrl) {
      return NextResponse.json(
        { error: "API URL not configured" },
        { status: 500 }
      );
    }

    const backendUrl = `${apiUrl}/analytics/prescription_uploads?start_date=${startDate}&end_date=${endDate}`;

    const response = await fetchWithRefresh(backendUrl, {
      method: "GET",
    });

    const data = await response.json().catch(() => ([]));

    if (!response.ok) {
      return NextResponse.json(
        { error: "Failed to fetch prescription uploads", ...data },
        { status: response.status }
      );
    }

    const nextResponse = NextResponse.json(data, { status: 200 });
    return setRefreshedTokens(nextResponse, response);
  } catch (error) {
    console.error("[Analytics API] Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
