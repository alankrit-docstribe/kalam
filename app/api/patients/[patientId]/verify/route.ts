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
      console.error("[Patient Verify API] API URL not configured");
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

    // Parse request body
    const body = await request.json();

    // Validate required fields
    if (!body.form_data || !Array.isArray(body.form_data) || body.form_data.length === 0) {
      return NextResponse.json(
        { error: "form_data is required and must be a non-empty array" },
        { status: 400 }
      );
    }

    const formData = body.form_data[0];
    if (!formData.age || !formData.gender || !formData.phone) {
      return NextResponse.json(
        { error: "age, gender, and phone are required in form_data" },
        { status: 400 }
      );
    }

    if (!body.verified_by) {
      return NextResponse.json(
        { error: "verified_by is required" },
        { status: 400 }
      );
    }

    if (!body.prescription_id) {
      return NextResponse.json(
        { error: "prescription_id is required" },
        { status: 400 }
      );
    }

    // workflow_code is optional - no validation needed

    const backendUrl = `${apiUrl}/patients/${patientId}/verify`;

    // console.log(`[Patient Verify API] Verifying patient: ${patientId}`);
    // console.log(`[Patient Verify API] Payload:`, JSON.stringify(body, null, 2));

    const response = await fetch(backendUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error(
        `[Patient Verify API] Failed to verify patient: ${response.status}`,
        data
      );
      return NextResponse.json(
        { error: data?.message || data?.detail || "Failed to verify patient", ...data },
        { status: response.status }
      );
    }

    // console.log(`[Patient Verify API] Patient verified successfully: ${patientId}`);
    return NextResponse.json({ success: true, ...data }, { status: 200 });
  } catch (error) {
    console.error("[Patient Verify API] Error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
