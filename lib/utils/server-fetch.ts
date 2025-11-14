/**
 * Server-side fetch utility with automatic token refresh
 * Use this in all API routes instead of direct fetch() calls
 */

import { cookies } from "next/headers";
import { NextResponse } from "next/server";

interface ServerFetchOptions {
  method?: string;
  body?: any;
  headers?: Record<string, string>;
}

interface RefreshTokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
}

/**
 * Server-side fetch with automatic token refresh on 401
 * Use this in all Next.js API routes to ensure tokens are refreshed automatically
 */
export async function fetchWithRefresh(
  backendUrl: string,
  options: ServerFetchOptions = {}
): Promise<Response> {
  const cookieStore = await cookies();
  let accessToken = cookieStore.get("access_token")?.value;

  if (!accessToken) {
    throw new Error("No access token found");
  }

  // First attempt with current token
  let response = await fetch(backendUrl, {
    method: options.method || "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      ...options.headers,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  });

  // If we get 401, try to refresh token
  if (response.status === 401) {
    console.log("[Server Fetch] Got 401, attempting token refresh...");

    // Get refresh token
    const refreshToken = cookieStore.get("refresh_token")?.value;

    if (!refreshToken || !accessToken) {
      console.log("[Server Fetch] No refresh token, cannot refresh");
      return response; // Return 401
    }

    // Call backend refresh endpoint
    const apiUrl = process.env.NEXT_PUBLIC_APP_URL;
    const refreshResponse = await fetch(`${apiUrl}/auth/refresh`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        refresh_token: refreshToken,
        access_token: accessToken,
      }),
    });

    if (refreshResponse.ok) {
      const refreshData: RefreshTokenResponse = await refreshResponse.json();
      const newAccessToken = refreshData.access_token;
      const newRefreshToken = refreshData.refresh_token;
      const expiresIn = refreshData.expires_in;

      console.log("[Server Fetch] Token refreshed successfully");

      // Retry original request with new token
      response = await fetch(backendUrl, {
        method: options.method || "GET",
        headers: {
          Authorization: `Bearer ${newAccessToken}`,
          "Content-Type": "application/json",
          ...options.headers,
        },
        body: options.body ? JSON.stringify(options.body) : undefined,
        cache: "no-store",
      });

      // Attach new tokens to response so API route can set them
      (response as any)._newTokens = {
        access_token: newAccessToken,
        refresh_token: newRefreshToken,
        expires_in: expiresIn,
      };
    } else {
      console.log("[Server Fetch] Token refresh failed");
      // Return original 401
    }
  }

  return response;
}

/**
 * Helper to set refreshed tokens on NextResponse
 * Call this before returning the response from your API route
 */
export function setRefreshedTokens(
  nextResponse: NextResponse,
  fetchResponse: Response
): NextResponse {
  const newTokens = (fetchResponse as any)._newTokens;

  if (newTokens) {
    console.log("[Server Fetch] Setting refreshed tokens in cookies");

    // Set new access token
    nextResponse.cookies.set("access_token", newTokens.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: newTokens.expires_in,
      path: "/",
    });

    // Set new refresh token if provided
    if (newTokens.refresh_token) {
      nextResponse.cookies.set("refresh_token", newTokens.refresh_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 30 * 24 * 60 * 60, // 30 days
        path: "/",
      });
    }
  }

  return nextResponse;
}
