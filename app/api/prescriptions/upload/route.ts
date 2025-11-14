import { NextResponse } from "next/server";
import { fetchWithRefresh, setRefreshedTokens } from "@/lib/utils/server-fetch";

export async function POST(request: Request) {
  try {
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

    const backendUrl = `${apiUrl}/prescriptions/upload`;
    // console.log("[Upload API] Calling backend:", backendUrl);

    let response: Response;

    if (contentType?.includes("multipart/form-data")) {
      // Handle FormData payload - convert to JSON object
      const formData = await request.formData();
      const formObject = Object.fromEntries(formData);
      response = await fetchWithRefresh(backendUrl, {
        method: "POST",
        body: formObject,
      });
    } else {
      // Handle JSON payload (default)
      const jsonBody = await request.json();
      response = await fetchWithRefresh(backendUrl, {
        method: "POST",
        body: jsonBody,
      });
    }

    // console.log("[Upload API] Backend response status:", response.status);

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

    // console.log("[Upload API] Upload successful");

    const nextResponse = NextResponse.json(
      {
        success: true,
        ...data,
      },
      { status: 200 }
    );
    return setRefreshedTokens(nextResponse, response);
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
