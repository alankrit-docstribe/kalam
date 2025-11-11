import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ actionId: string }> }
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
      console.error("[Visit Actions API] API URL not configured");
      return NextResponse.json(
        { error: "API URL not configured" },
        { status: 500 }
      );
    }

    // Await params to get the actionId
    const { actionId } = await params;

    if (!actionId) {
      return NextResponse.json(
        { error: "Action ID is required" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const backendUrl = `${apiUrl}/visit-actions/${actionId}/title`;

    // Map 'title' from frontend to 'task_name' for backend
    const backendBody = {
      task_name: body.title || body.task_name,
    };

    console.log(`[Visit Actions API] Updating visit action: ${actionId}`, backendBody);

    const response = await fetch(backendUrl, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(backendBody),
    });

    const data = await response.json().catch(() => ({}));

    console.log(`[Visit Actions API] Backend response status: ${response.status}`, data);

    if (!response.ok) {
      console.error(
        `[Visit Actions API] Failed to update visit action: ${response.status}`,
        data
      );
      return NextResponse.json(
        { error: data?.message || "Failed to update visit action", ...data },
        { status: response.status }
      );
    }

    console.log(`[Visit Actions API] Successfully updated visit action: ${actionId}`);
    return NextResponse.json({ success: true, ...data }, { status: 200 });
  } catch (error) {
    console.error("[Visit Actions API] Error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
