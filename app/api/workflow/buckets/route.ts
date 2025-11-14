import { NextResponse } from "next/server";
import { fetchWithRefresh, setRefreshedTokens } from "@/lib/utils/server-fetch";

export const dynamic = "force-dynamic"; // do not statically cache

export async function GET(request: Request) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_APP_URL;

    if (!apiUrl) {
      console.error("[Workflow Buckets API] API URL not configured");
      return NextResponse.json(
        { error: "API URL not configured" },
        { status: 500 }
      );
    }

    const backendUrl = `${apiUrl}/workflow/buckets`;
    // console.log("[Workflow Buckets API] Calling backend:", backendUrl);

    const upstream = await fetchWithRefresh(backendUrl, {
      method: "GET",
      headers: {
        accept: "application/json",
      },
    });

    // console.log(
    //   "[Workflow Buckets API] Backend response status:",
    //   upstream.status
    // );

    const data = await upstream.json().catch(() => ({}));

    if (!upstream.ok) {
      console.error("[Workflow Buckets API] Backend returned error:", {
        status: upstream.status,
        data: data,
      });
      return NextResponse.json(
        {
          error: data.message || "Failed to fetch workflow buckets",
          ...data,
        },
        { status: upstream.status }
      );
    }

    // console.log("[Workflow Buckets API] Fetch successful");

    const response = NextResponse.json(data, { status: upstream.status });
    return setRefreshedTokens(response, upstream);
  } catch (err) {
    console.error("[Workflow Buckets API] Error:", err);
    return NextResponse.json(
      {
        message: "Failed to fetch workflow buckets",
        error: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 502 }
    );
  }
}
