import { NextResponse } from "next/server";
import { cookies } from "next/headers";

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
      console.error("[Upload API] API URL not configured");
      return NextResponse.json(
        { error: "API URL not configured" },
        { status: 500 }
      );
    }

    // Get the content type to determine if it's JSON or FormData
    const contentType = request.headers.get("content-type");

    let body;

    let headers: HeadersInit;
    const baseHeaders: HeadersInit = {
      Authorization: `Bearer ${accessToken}`,
    };

    let headers: HeadersInit;
    if (contentType?.includes("application/json")) {
      // Handle JSON payload
      body = await request.json();
      headers = {
        Authorization: `Bearer ${accessToken}`,
        ...baseHeaders,
        "Content-Type": "application/json",
      };
      body = JSON.stringify(body);
    } else if (contentType?.includes("multipart/form-data")) {
      // Handle FormData payload
      body = await request.formData();
      headers = baseHeaders;
      // Don't set Content-Type for FormData - fetch will set it with boundary
      headers = {
        Authorization: `Bearer ${accessToken}`,
      };
    } else {
      // Try to parse as JSON by default
      body = await request.json();
      headers = {

        Authorization: `Bearer ${accessToken}`,

        ...baseHeaders,

        "Content-Type": "application/json",
      };
      body = JSON.stringify(body);
    }

    const backendUrl = `${apiUrl}/prescriptions/upload`;
    console.log("[Upload API] Calling backend:", backendUrl);

    const response = await fetch(backendUrl, {
      method: "POST",
      headers: headers,
      body: body,
    });

    console.log("[Upload API] Backend response status:", response.status);

    const data = await response.json();

    if (!response.ok) {
      console.error("[Upload API] Backend returned error:", {
        status: response.status,
        data: data,
      });
      return NextResponse.json(
        {
          error: data.message || "Upload failed",
          ...data,
        },
        { status: response.status }
      );
    }

    console.log("[Upload API] Upload successful");

    return NextResponse.json(
      {
        success: true,
        ...data,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[Upload API] Error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
