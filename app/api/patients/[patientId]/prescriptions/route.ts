import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ patientId: string }> }
) {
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
      console.error("[Prescription Images API] API URL not configured");
      return NextResponse.json(
        { error: "API URL not configured" },
        { status: 500 }
      );
    }

    // Await params to get the patientId (kept for route structure, may not be used)
    const { patientId } = await params;

    // Get file_ids from request body
    const body = await request.json();
    const { file_ids, use_cache = true } = body;

    if (!file_ids || !Array.isArray(file_ids) || file_ids.length === 0) {
      return NextResponse.json(
        { error: "file_ids array is required" },
        { status: 400 }
      );
    }

    // Build the backend URL - the correct endpoint is /prescriptions/urls
    const backendUrl = `${apiUrl}/prescriptions/urls`;

    // console.log(`[Prescription Images API] Fetching prescription URLs`, {
    //   patientId,
    //   fileIdsCount: file_ids.length,
    //   file_ids
    // });

    const response = await fetch(backendUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        file_ids,
        use_cache
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error(
        `[Prescription Images API] Failed to fetch prescription URLs: ${response.status}`,
        data
      );
      return NextResponse.json(
        { error: data?.message || "Failed to fetch prescription URLs", ...data },
        { status: response.status }
      );
    }

    // console.log(`[Prescription Images API] Successfully fetched URLs`, {
    //   totalCount: data.data?.total_count,
    //   cachedCount: data.data?.cached_count,
    //   generatedCount: data.data?.generated_count
    // });

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("[Prescription Images API] Error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
