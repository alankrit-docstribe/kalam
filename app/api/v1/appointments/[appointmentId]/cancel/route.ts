import { NextResponse } from "next/server";
import { fetchWithRefresh, setRefreshedTokens } from "@/lib/utils/server-fetch";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ appointmentId: string }> }
) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_APP_URL;
    if (!apiUrl) {
      console.error("[Appointment Cancel API] API URL not configured");
      return NextResponse.json(
        { error: "API URL not configured" },
        { status: 500 }
      );
    }

    const { appointmentId } = await params;

    if (!appointmentId) {
      return NextResponse.json(
        { error: "Appointment ID is required" },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => null);
    const remarks = body?.remarks?.trim();

    if (!remarks) {
      return NextResponse.json(
        { error: "Remarks are required for cancellation" },
        { status: 400 }
      );
    }

    const backendUrl = `${apiUrl}/appointments/${appointmentId}/cancel`;

    const response = await fetchWithRefresh(backendUrl, {
      method: "PATCH",
      body: { ...body, remarks },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error(
        `[Appointment Cancel API] Failed with status ${response.status}`,
        data
      );
      return NextResponse.json(
        { error: data?.message || "Failed to cancel appointment", ...data },
        { status: response.status }
      );
    }

    const nextResponse = NextResponse.json(data, { status: 200 });
    return setRefreshedTokens(nextResponse, response);
  } catch (error) {
    console.error("[Appointment Cancel API] Error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
