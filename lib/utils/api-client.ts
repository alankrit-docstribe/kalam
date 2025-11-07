/**
 * API Client with automatic token refresh
 * Use this for all authenticated API calls
 */

interface FetchOptions extends RequestInit {
  skipRefresh?: boolean; // Skip token refresh for this request
}

let isRefreshing = false;
let refreshPromise: Promise<boolean> | null = null;

/**
 * Refresh the access token
 */
async function refreshAccessToken(): Promise<boolean> {
  try {
    const response = await fetch("/api/auth/refresh", {
      method: "POST",
    });

    return response.ok;
  } catch (error) {
    console.error("Token refresh failed:", error);
    return false;
  }
}

/**
 * Enhanced fetch with automatic token refresh on 401
 */
export async function fetchWithAuth(
  url: string,
  options: FetchOptions = {}
): Promise<Response> {
  const { skipRefresh, ...fetchOptions } = options;

  // Make the initial request
  let response = await fetch(url, {
    ...fetchOptions,
    credentials: "include", // Important: include cookies
  });

  // If we get a 401 and haven't skipped refresh, try to refresh the token
  if (response.status === 401 && !skipRefresh) {
    // If a refresh is already in progress, wait for it
    if (isRefreshing && refreshPromise) {
      const refreshed = await refreshPromise;
      if (refreshed) {
        // Retry the original request
        response = await fetch(url, {
          ...fetchOptions,
          credentials: "include",
        });
      }
    } else {
      // Start a new refresh
      isRefreshing = true;
      refreshPromise = refreshAccessToken();

      const refreshed = await refreshPromise;

      isRefreshing = false;
      refreshPromise = null;

      if (refreshed) {
        // Retry the original request with new token
        response = await fetch(url, {
          ...fetchOptions,
          credentials: "include",
        });
      } else {
        // Refresh failed, redirect to login
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
      }
    }
  }

  return response;
}

/**
 * API client methods
 */
export const apiClient = {
  async get<T>(url: string, options?: FetchOptions): Promise<T> {
    const response = await fetchWithAuth(url, {
      ...options,
      method: "GET",
    });

    if (!response.ok) {
      throw new Error(`GET ${url} failed: ${response.statusText}`);
    }

    return response.json();
  },

  async post<T>(url: string, data?: unknown, options?: FetchOptions): Promise<T> {
    const response = await fetchWithAuth(url, {
      ...options,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
      body: data ? JSON.stringify(data) : undefined,
    });

    if (!response.ok) {
      throw new Error(`POST ${url} failed: ${response.statusText}`);
    }

    return response.json();
  },

  async put<T>(url: string, data?: unknown, options?: FetchOptions): Promise<T> {
    const response = await fetchWithAuth(url, {
      ...options,
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
      body: data ? JSON.stringify(data) : undefined,
    });

    if (!response.ok) {
      throw new Error(`PUT ${url} failed: ${response.statusText}`);
    }

    return response.json();
  },

  async delete<T>(url: string, options?: FetchOptions): Promise<T> {
    const response = await fetchWithAuth(url, {
      ...options,
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error(`DELETE ${url} failed: ${response.statusText}`);
    }

    return response.json();
  },

  async patch<T>(url: string, data?: unknown, options?: FetchOptions): Promise<T> {
    const response = await fetchWithAuth(url, {
      ...options,
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
      body: data ? JSON.stringify(data) : undefined,
    });

    if (!response.ok) {
      throw new Error(`PATCH ${url} failed: ${response.statusText}`);
    }

    return response.json();
  },
};
