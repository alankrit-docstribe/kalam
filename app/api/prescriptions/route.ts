import { NextResponse } from "next/server";
import { fetchWithRefresh, setRefreshedTokens } from "@/lib/utils/server-fetch";

export async function GET(request: Request) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_APP_URL;

    if (!apiUrl) {
      console.error("[Prescriptions API] API URL not configured");
      return NextResponse.json(
        { error: "API URL not configured" },
        { status: 500 }
      );
    }

    // Extract query parameters from the request URL and forward them to backend
    const { searchParams } = new URL(request.url);
    const queryString = searchParams.toString();
    const backendUrl = `${apiUrl}/prescriptions${queryString ? `?${queryString}` : ''}`;

    const response = await fetchWithRefresh(backendUrl, {
      method: "GET",
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("[Prescriptions API] Backend returned error:", {
        status: response.status,
        data: data,
      });
      return NextResponse.json(
        {
          error: data.message || "Failed to fetch prescriptions",
          ...data,
        },
        { status: response.status }
      );
    }

    // If backend returns new structure with data wrapper, pass it through
    // Otherwise maintain backward compatibility
    let nextResponse;
    if (data.success !== undefined) {
      nextResponse = NextResponse.json(data, { status: 200 });
    } else {
      // Fallback for old format without success field
      nextResponse = NextResponse.json(
        {
          success: true,
          ...data,
        },
        { status: 200 }
      );
    }

    return setRefreshedTokens(nextResponse, response);
  } catch (error) {
    console.error("[Prescriptions API] Error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
