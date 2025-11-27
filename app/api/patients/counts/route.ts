import { NextResponse } from "next/server";
import { fetchWithRefresh, setRefreshedTokens } from "@/lib/utils/server-fetch";

export const dynamic = "force-dynamic"; // do not statically cache

export async function GET(request: Request) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_APP_URL;

    if (!apiUrl) {
      console.error("[Patients Counts API] API URL not configured");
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
    const trimester = searchParams.get("trimester") || "";
    const eddPresent = searchParams.get("edd_present") || "";

    // Build backend URL with query parameters
    let backendUrl = `${apiUrl}/patients/counts?workflow=${workflow}&view_mode=${viewMode}&page=${page}&page_size=${pageSize}`;
    if (bucket) {
      backendUrl += `&bucket=${bucket}`;
    }
    if (trimester) {
      backendUrl += `&trimester=${encodeURIComponent(trimester)}`;
    }
    if (eddPresent) {
      backendUrl += `&edd_present=${encodeURIComponent(eddPresent)}`;
    }
    if (actionType) {
      backendUrl += `&action_type=${actionType}`;
    }

    // console.log("[Patients Counts API] Calling backend:", backendUrl);

    const upstream = await fetchWithRefresh(backendUrl, {
      method: "GET",
    });

    if (!upstream.ok) {
      const errorText = await upstream.text();
      console.error(
        `[Patients Counts API] Backend returned ${upstream.status}:`,
        errorText
      );
      return NextResponse.json(
        {
          error: `Backend request failed with status ${upstream.status}`,
          details: errorText,
        },
        { status: upstream.status }
      );
    }

    const data = await upstream.json();
    // console.log(
    //   "[Patients Counts API] Response:",
    //   JSON.stringify(data, null, 2)
    // );

    const nextResponse = NextResponse.json(data);
    return setRefreshedTokens(nextResponse, upstream);
  } catch (error) {
    console.error("[Patients Counts API] Error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
