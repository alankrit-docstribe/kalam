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
    // console.log("[Prescriptions API] Calling backend:", backendUrl);

    const response = await fetch(backendUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
      },
    });

    // console.log("[Prescriptions API] Backend response status:", response.status);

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

    // console.log("[Prescriptions API] Fetch successful", JSON.stringify(data, null, 2));

    // If backend returns new structure with data wrapper, pass it through
    // Otherwise maintain backward compatibility
    if (data.success !== undefined) {
      return NextResponse.json(data, { status: 200 });
    }

    // Fallback for old format without success field
    return NextResponse.json(
      {
        success: true,
        ...data,
      },
      { status: 200 }
    );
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
