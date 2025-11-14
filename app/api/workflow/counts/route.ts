import { NextResponse } from "next/server";
import { fetchWithRefresh, setRefreshedTokens } from "@/lib/utils/server-fetch";

export const dynamic = "force-dynamic"; // do not statically cache

export async function GET(request: Request) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_APP_URL;

    if (!apiUrl) {
      console.error("[Workflow Counts API] API URL not configured");
      return NextResponse.json(
        { error: "API URL not configured" },
        { status: 500 }
      );
    }

    // Extract query parameters from request URL
    const { searchParams } = new URL(request.url);
    const workflow = searchParams.get("workflow") || "cancer_workflow";
    const bucket = searchParams.get("bucket") || "";
    const viewMode = searchParams.get("view_mode") || "patient";
    const page = searchParams.get("page") || "1";
    const pageSize = searchParams.get("page_size") || "20";
    const actionType = searchParams.get("action_type") || "";

    // Build backend URL with query parameters
    let backendUrl = `${apiUrl}/patients/counts?workflow=${workflow}&view_mode=task &page=${page}&page_size=${pageSize}`;
    if (bucket) {
      backendUrl += `&bucket=${bucket}`;
    }
    if (actionType) {
      backendUrl += `&action_type=${actionType}`;
    }

    // console.log("[Workflow Counts API] Calling backend:", backendUrl);

    const upstream = await fetchWithRefresh(backendUrl, {
      method: "GET",
      headers: {
        accept: "application/json",
      },
    });

    // console.log(
    //   "[Workflow Counts API] Backend response status:",
    //   upstream.status
    // );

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

    // console.log("[Workflow Counts API] Fetch successful");

    const response = NextResponse.json(data, { status: upstream.status });
    return setRefreshedTokens(response, upstream);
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
