import { NextResponse } from "next/server";
import { fetchWithRefresh, setRefreshedTokens } from "@/lib/utils/server-fetch";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ patientId: string }> }
) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_APP_URL;
    if (!apiUrl) {
      console.error("[Patient Profile API] API URL not configured");
      return NextResponse.json(
        { error: "API URL not configured" },
        { status: 500 }
      );
    }

    // Await params to get the patientId
    const { patientId } = await params;

    if (!patientId) {
      return NextResponse.json(
        { error: "Patient ID is required" },
        { status: 400 }
      );
    }

    const backendUrl = `${apiUrl}/patients/${patientId}/profile`;

    // console.log(`[Patient Profile API] Fetching profile for patient: ${patientId}`);

    const response = await fetchWithRefresh(backendUrl, {
      method: "GET",
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error(
        `[Patient Profile API] Failed to fetch patient profile: ${response.status}`,
        data
      );
      return NextResponse.json(
        { error: data?.message || "Failed to fetch patient profile", ...data },
        { status: response.status }
      );
    }

    const nextResponse = NextResponse.json({ success: true, ...data }, { status: 200 });
    return setRefreshedTokens(nextResponse, response);
  } catch (error) {
    console.error("[Patient Profile API] Error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ patientId: string }> }
) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_APP_URL;
    if (!apiUrl) {
      console.error("[Patient Profile API] API URL not configured");
      return NextResponse.json(
        { error: "API URL not configured" },
        { status: 500 }
      );
    }

    // Await params to get the patientId
    const { patientId } = await params;

    if (!patientId) {
      return NextResponse.json(
        { error: "Patient ID is required" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const backendUrl = `${apiUrl}/patients/${patientId}/profile`;

    // console.log(`[Patient Profile API] Updating profile for patient: ${patientId}`);

    const response = await fetchWithRefresh(backendUrl, {
      method: "PATCH",
      body: body,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error(
        `[Patient Profile API] Failed to update patient profile: ${response.status}`,
        data
      );
      return NextResponse.json(
        { error: data?.message || "Failed to update patient profile", ...data },
        { status: response.status }
      );
    }

    const nextResponse = NextResponse.json({ success: true, ...data }, { status: 200 });
    return setRefreshedTokens(nextResponse, response);
  } catch (error) {
    console.error("[Patient Profile API] Error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
