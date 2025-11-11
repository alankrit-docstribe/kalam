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
      console.error("[Confirm Upload API] API URL not configured");
      return NextResponse.json(
        { error: "API URL not configured" },
        { status: 500 }
      );
    }

    // Expect JSON body
    const body = await request.json().catch(() => ({}));

    const backendUrl = `${apiUrl}/prescriptions/confirm-upload`;
    // console.log("[Confirm Upload API] Calling backend:", backendUrl);

    const response = await fetch(backendUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });

    // console.log(
    //   "[Confirm Upload API] Backend response status:",
    //   response.status
    // );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error("[Confirm Upload API] Backend returned error:", {
        status: response.status,
        data,
      });
      return NextResponse.json(
        { error: data.message || "Confirm upload failed", ...data },
        { status: response.status }
      );
    }

    // console.log("[Confirm Upload API] Confirm successful");

    return NextResponse.json({ success: true, ...data }, { status: 200 });
  } catch (error) {
    console.error("[Confirm Upload API] Error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
