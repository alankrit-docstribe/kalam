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
      console.error("[Workflow Counts API] API URL not configured");
      return NextResponse.json(
        { error: "API URL not configured" },
        { status: 500 }
      );
    }

    const backendUrl = `${apiUrl}/workflow/counts`;
    console.log("[Workflow Counts API] Calling backend:", backendUrl);

    const upstream = await fetch(backendUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        accept: "application/json",
      },
      // Server-side fetch avoids browser CORS
      cache: "no-store",
    });

    console.log(
      "[Workflow Counts API] Backend response status:",
      upstream.status
    );

    const data = await upstream.json().catch(() => ({}));

    if (!upstream.ok) {
      console.error("[Workflow Counts API] Backend returned error:", {
        status: upstream.status,
        data: data,
      });
      return NextResponse.json(
        {
          error: data.message || "Failed to fetch workflow counts",
          ...data,
        },
        { status: upstream.status }
      );
    }

    console.log("[Workflow Counts API] Fetch successful");

    return NextResponse.json(data, { status: upstream.status });
  } catch (err) {
    console.error("[Workflow Counts API] Error:", err);
    return NextResponse.json(
      {
        message: "Failed to fetch workflow counts",
        error: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 502 }
    );
  }
}
