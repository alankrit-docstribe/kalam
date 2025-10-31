import { http, HttpResponse } from 'msw'
import {
  mockLoginResponse,
  mockFailedLoginResponse,
  mockSessionResponse,
  mockRefreshResponse,
  mockLogoutResponse,
  mockCredentials,
  mockApiErrors,
  mockFeatureFlags,
  mockLoginConfigData,
} from '@/tests/fixtures/auth-fixtures'
import { mockWorkflows } from '@/tests/fixtures/workflow-fixtures'

// Define your API handlers here
export const handlers = [
  // Login endpoint - Frontend Next.js API route
  http.post('/api/login', async ({ request }) => {
    const body = (await request.json()) as { email: string; password: string }

    // Validate required fields
    if (!body.email || !body.password) {
      return HttpResponse.json(mockApiErrors.badRequest, { status: 400 })
    }

    // Check credentials
    if (
      body.email === mockCredentials.valid.email &&
      body.password === mockCredentials.valid.password
    ) {
      // Return successful login with cookies
      const response = HttpResponse.json(
        {
          success: true,
          data: {
            user: mockLoginResponse.data.user,
            permissions: mockLoginResponse.data.permissions,
            client: mockLoginConfigData.client,
            centers: [],
            feature_flags: mockFeatureFlags,
            workflows: mockWorkflows,
            config_data: mockLoginConfigData,
          },
        },
        {
          status: 200,
          headers: {
            'Set-Cookie': [
              `access_token=${mockLoginResponse.data.token.access_token}; HttpOnly; Path=/; SameSite=Lax`,
              `refresh_token=${mockLoginResponse.data.token.refresh_token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=2592000`,
            ].join(', '),
          },
        }
      )
      return response
    }

    // Invalid credentials
    return HttpResponse.json(mockApiErrors.unauthorized, { status: 401 })
  }),

  // External backend login endpoint (for testing API route)
  http.post(`${process.env.NEXT_PUBLIC_APP_URL}/api/v1/login`, async ({ request }) => {
    const body = (await request.json()) as { email: string; password: string }

    if (
      body.email === mockCredentials.valid.email &&
      body.password === mockCredentials.valid.password
    ) {
      return HttpResponse.json(mockLoginResponse)
    }

    return HttpResponse.json(mockFailedLoginResponse, { status: 401 })
  }),

  // Session check endpoint
  http.get('/api/auth/me', ({ cookies }) => {
    const accessToken = cookies.access_token

    if (accessToken && accessToken === mockLoginResponse.data.token.access_token) {
      return HttpResponse.json(mockSessionResponse, { status: 200 })
    }

    return HttpResponse.json(
      { success: false, error: 'Not authenticated' },
      { status: 401 }
    )
  }),

  http.get('/api/auth/session', ({ cookies }) => {
    const accessToken = cookies.access_token

    // Check if access token exists
    if (accessToken && accessToken === mockLoginResponse.data.token.access_token) {
      return HttpResponse.json(mockSessionResponse, { status: 200 })
    }

    // No valid session
    return HttpResponse.json(
      { success: false, error: 'Not authenticated' },
      { status: 401 }
    )
  }),

  // Token refresh endpoint
  http.post('/api/auth/refresh', ({ cookies }) => {
    const refreshToken = cookies.refresh_token

    // Check if refresh token exists and is valid
    if (refreshToken && refreshToken === mockLoginResponse.data.token.refresh_token) {
      return HttpResponse.json(
        mockRefreshResponse,
        {
          status: 200,
          headers: {
            'Set-Cookie': `access_token=new-mock-access-token; HttpOnly; Path=/; SameSite=Lax; Max-Age=3600`,
          },
        }
      )
    }

    // Invalid or expired refresh token
    return HttpResponse.json(mockApiErrors.tokenExpired, { status: 401 })
  }),

  // External backend refresh endpoint
  http.post(`${process.env.NEXT_PUBLIC_APP_URL}/api/v1/auth/refresh`, ({ cookies }) => {
    const refreshToken = cookies.refresh_token

    if (refreshToken && refreshToken === mockLoginResponse.data.token.refresh_token) {
      return HttpResponse.json({
        success: true,
        data: {
          access_token: 'new-mock-access-token',
          expires_in: 3600,
        },
      })
    }

    return HttpResponse.json(mockApiErrors.tokenExpired, { status: 401 })
  }),

  // Logout endpoint
  http.post('/api/auth/logout', () => {
    return HttpResponse.json(
      mockLogoutResponse,
      {
        status: 200,
        headers: {
          'Set-Cookie': [
            'access_token=; HttpOnly; Path=/; Max-Age=0',
            'refresh_token=; HttpOnly; Path=/; Max-Age=0',
          ].join(', '),
        },
      }
    )
  }),

  // Health check endpoint (example)
  http.get('/api/health', () => {
    return HttpResponse.json({ status: 'ok' })
  }),

  // Protected API endpoint example (for testing apiClient)
  http.get('/api/protected-resource', ({ cookies }) => {
    const accessToken = cookies.access_token

    if (accessToken && accessToken.startsWith('mock-access-token')) {
      return HttpResponse.json({
        success: true,
        data: { message: 'Protected data' },
      })
    }

    return HttpResponse.json(
      { success: false, error: 'Unauthorized' },
      { status: 401 }
    )
  }),
]
