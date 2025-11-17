"use server"

import { fetchWithRefresh, setRefreshedTokens } from "@/lib/utils/server-fetch"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_APP_URL
    if (!apiUrl) {
      console.error("[Visit Actions API] API URL not configured")
      return NextResponse.json(
        { error: "API URL not configured" },
        { status: 500 }
      )
    }

    const payload = await request.json()
    const backendUrl = `${apiUrl}/visit-actions/`

    // console.log("[Visit Actions API] Creating visit action", {
    //   backendUrl,
    //   patient_id: payload?.patient_id,
    //   task_type: payload?.task_type,
    // })

    const response = await fetchWithRefresh(backendUrl, {
      method: "POST",
      body: payload,
    })

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
      console.error(
        `[Visit Actions API] Failed to create visit action: ${response.status}`,
        data
      )
      return NextResponse.json(
        {
          error: data?.message || "Failed to create visit action",
          ...data,
        },
        { status: response.status }
      )
    }

    const nextResponse = NextResponse.json({ success: true, ...data }, { status: 200 })
    return setRefreshedTokens(nextResponse, response)
  } catch (error) {
    console.error("[Visit Actions API] Error:", error)
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    )
  }
}
