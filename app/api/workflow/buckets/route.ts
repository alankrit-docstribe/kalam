import { NextResponse } from "next/server";

export const dynamic = "force-dynamic"; // do not statically cache

export async function GET() {
  try {
    const upstream = await fetch(
      "https://kalaam.docstribe.com/api/v1/workflow/buckets",
      {
        method: "GET",
        headers: { accept: "application/json" },
        // Server-side fetch avoids browser CORS
        cache: "no-store",
      }
    );

    const data = await upstream.json().catch(() => ({}));
    return NextResponse.json(data, { status: upstream.status });
  } catch (err) {
    return NextResponse.json(
      { message: "Failed to fetch workflow buckets" },
      { status: 502 }
    );
  }
}
